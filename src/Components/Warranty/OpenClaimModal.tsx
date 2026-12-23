import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { X } from 'lucide-react';
import ReusableModal from '@/Components/ui/CustomUi/ReuseableModal';
import { Button } from '@/Components/ui/button';
import tryCatchWrapper from '@/utils/tryCatchWrapper';
import { uploadFiles } from '@/utils/apiFiles';
import { useCreateWarrantyClaimMutation } from '@/redux/features/warranty/warrantyApi';
import { useGetCustomerByIdQuery, useGlobalSearchQuery } from '@/redux/features/customers/customersApi';
import { useGetPoolEquipmentQuery } from '@/redux/features/pools/poolsApi';
import type { IPoolEquipmentItem } from '@/types';
import { WarrantyBadge } from './warrantyHelpers';

const input = 'h-10 rounded-lg border border-[#E8E8E4] bg-white px-3 text-sm text-[#1A1A1E] outline-none focus:border-[#1668D6]';
const label = 'text-xs font-medium text-[#6B6D75]';
const OTHER = '__other__';
const MAX_PHOTOS = 8;
const MAX_BYTES = 10 * 1024 * 1024;

const machineName = (e: IPoolEquipmentItem) => [e.type, e.brand].filter(Boolean).join(' · ');
const machineDetail = (e: IPoolEquipmentItem) => [e.model, e.serialNumber].filter(Boolean).join(' · ');

/** Office opens a warranty claim for a customer (`POST /warranty-claims`). */
export default function OpenClaimModal({ onClose }: { onClose: () => void }) {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [customer, setCustomer] = useState<{ _id: string; name: string } | null>(null);
  const [poolId, setPoolId] = useState('');
  const [machineId, setMachineId] = useState('');
  const [machine, setMachine] = useState('');
  const [model, setModel] = useState('');
  const [serial, setSerial] = useState('');
  const [description, setDescription] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const [claimOpenMessage, setClaimOpenMessage] = useState('');
  const [createClaim, { isLoading }] = useCreateWarrantyClaimMutation();

  useEffect(() => {
    const t = setTimeout(() => setQuery(search.trim()), 350);
    return () => clearTimeout(t);
  }, [search]);
  const { data: found, isFetching: searching, isError: searchFailed } = useGlobalSearchQuery(query, { skip: query.length < 2 });
  // currentData: while another customer loads, `data` would still hold the previous customer's pools.
  const { currentData: detail, isFetching: loadingPools, isError: poolsFailed } = useGetCustomerByIdQuery(customer?._id ?? '', { skip: !customer });
  const pools = detail?.data?.pools ?? [];
  useEffect(() => {
    if (pools.length === 1) setPoolId(pools[0]._id);
  }, [pools]);
  const poolOk = !!poolId && pools.some((p) => p._id === poolId);

  const {
    currentData: equipmentData,
    isFetching: loadingEquipment,
    isError: equipmentFailed,
  } = useGetPoolEquipmentQuery(poolId, { skip: !poolOk });
  const equipment = (equipmentData?.data ?? []).filter((e) => e.status === 'ACTIVE' || e.status === 'REPAIR_NEEDED');
  const selected = equipment.find((e) => e._id === machineId);
  const isOther = machineId === OTHER;

  // Object URLs for the chosen photos, released when the list changes or the modal closes.
  const previews = useMemo(() => files.map((f) => URL.createObjectURL(f)), [files]);
  useEffect(() => () => previews.forEach((u) => URL.revokeObjectURL(u)), [previews]);

  const busy = uploading || isLoading;
  const problem = !customer
    ? 'Choose the customer.'
    : !poolOk
      ? 'Choose the pool.'
      : !machineId
        ? 'Choose the machine.'
        : isOther && !machine.trim()
          ? 'Write which machine it is.'
          : !description.trim()
            ? 'Say what happened.'
            : null;

  const pickCustomer = (c: { _id: string; name: string }) => {
    setCustomer(c);
    setSearch('');
    setPoolId('');
    setMachineId('');
    setClaimOpenMessage('');
  };

  const onPickFiles = (list: FileList | null) => {
    const picked = Array.from(list ?? []);
    if (!picked.length) return;
    const tooBig = picked.find((f) => f.size > MAX_BYTES);
    if (tooBig) {
      toast.error(`${tooBig.name} is over 10 MB. Please choose a smaller photo.`);
      return;
    }
    if (files.length + picked.length > MAX_PHOTOS) {
      toast.error(`You can add up to ${MAX_PHOTOS} photos.`);
      return;
    }
    setFiles((prev) => [...prev, ...picked]);
  };

  const save = async () => {
    if (problem) return;
    setClaimOpenMessage('');
    // Photos first (4 at a time), then the claim with their URLs.
    let photos: string[] = [];
    if (files.length) {
      setUploading(true);
      try {
        for (let i = 0; i < files.length; i += 4) {
          photos = photos.concat((await uploadFiles(files.slice(i, i + 4), poolId)).map((f) => f.url));
        }
      } catch (e) {
        setUploading(false);
        toast.error(e instanceof Error ? e.message : 'Upload failed');
        return;
      }
      setUploading(false);
    }
    const res = await tryCatchWrapper(
      createClaim,
      {
        body: {
          poolId,
          ...(isOther
            ? { machine: machine.trim(), ...(model.trim() ? { model: model.trim() } : {}), ...(serial.trim() ? { serialNumber: serial.trim() } : {}) }
            : { equipmentId: machineId }),
          description: description.trim(),
          ...(photos.length ? { photos } : {}),
        },
      },
      { toastLoadingMessage: 'Opening claim...', toastSuccessMessage: 'Warranty claim opened' },
    );
    if (res?.success) {
      onClose();
      navigate(`/admin/warranty/${res.data._id}`);
    } else if (res?.code === 'CLAIM_OPEN') {
      setClaimOpenMessage(res.message);
    }
  };

  return (
    <ReusableModal
      open
      onOpenChange={(o) => !o && !busy && onClose()}
      title="Open warranty claim"
      description="A machine has failed. Say which one and what happened."
      maxWidth="sm:max-w-[620px]"
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button onClick={save} disabled={!!problem || busy}>
            {uploading ? 'Uploading photos...' : isLoading ? 'Opening...' : 'Open claim'}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <span className={label}>Customer</span>
          {customer ? (
            <div className="flex items-center justify-between gap-3 rounded-lg border border-[#E8E8E4] px-3 py-2">
              <span className="text-sm font-medium text-[#16171A]" translate="no">{customer.name}</span>
              <button
                type="button"
                onClick={() => {
                  setCustomer(null);
                  setPoolId('');
                  setMachineId('');
                  setClaimOpenMessage('');
                }}
                className="text-xs font-medium text-[#1668D6] cursor-pointer"
              >
                Change
              </button>
            </div>
          ) : (
            <>
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name or email" className={input} autoFocus />
              {query.length >= 2 && (
                <div className="flex flex-col rounded-lg border border-[#E8E8E4] divide-y divide-[#F0F0EE] max-h-48 overflow-y-auto">
                  {searching ? (
                    <div className="px-3 py-2 text-sm text-[#6B6D75]">Searching...</div>
                  ) : searchFailed ? (
                    <div className="px-3 py-2 text-sm text-[#D6493C]">Could not search. Try again.</div>
                  ) : (found?.data?.customers ?? []).length === 0 ? (
                    <div className="px-3 py-2 text-sm text-[#6B6D75]">No customer found.</div>
                  ) : (
                    (found?.data?.customers ?? []).map((c) => (
                      <button key={c._id} type="button" onClick={() => pickCustomer(c)} className="text-left px-3 py-2 text-sm hover:bg-[#FAFAF9] cursor-pointer">
                        <span className="font-medium text-[#16171A]" translate="no">{c.name}</span>
                        <span className="text-[#6B6D75]" translate="no"> · {c.email}</span>
                      </button>
                    ))
                  )}
                </div>
              )}
            </>
          )}
        </div>

        {customer && (
          <label className="flex flex-col gap-1.5">
            <span className={label}>Pool</span>
            {loadingPools ? (
              <span className="text-sm text-[#6B6D75]">Loading pools...</span>
            ) : poolsFailed ? (
              <span className="text-sm text-[#D6493C]">Could not load the pools of this customer.</span>
            ) : pools.length === 0 ? (
              <span className="text-sm text-[#D6493C]">This customer has no pool.</span>
            ) : (
              <select
                value={poolId}
                onChange={(e) => {
                  setPoolId(e.target.value);
                  setMachineId('');
                  setClaimOpenMessage('');
                }}
                className={input}
              >
                <option value="">Choose a pool</option>
                {pools.map((p) => (
                  <option key={p._id} value={p._id}>
                    {p.name}
                  </option>
                ))}
              </select>
            )}
          </label>
        )}

        {poolOk && (
          <div className="flex flex-col gap-1.5">
            <span className={label}>Machine</span>
            {loadingEquipment ? (
              <span className="text-sm text-[#6B6D75]">Loading machines...</span>
            ) : equipmentFailed ? (
              <span className="text-sm text-[#D6493C]">Could not load the machines of this pool.</span>
            ) : (
              <select
                value={machineId}
                onChange={(e) => {
                  setMachineId(e.target.value);
                  setClaimOpenMessage('');
                }}
                className={input}
              >
                <option value="">Choose a machine</option>
                {equipment.map((e) => (
                  <option key={e._id} value={e._id}>
                    {[machineName(e), machineDetail(e)].filter(Boolean).join(' — ')}
                  </option>
                ))}
                <option value={OTHER}>Other machine…</option>
              </select>
            )}
            {!loadingEquipment && !equipmentFailed && equipment.length === 0 && (
              <span className="text-xs text-[#6B6D75]">No machines are registered on this pool. Use “Other machine”.</span>
            )}
            {selected && (
              <div className="flex flex-wrap items-center gap-2 rounded-lg bg-[#F4F4F2] px-3 py-2 text-xs text-[#3A3B40]" translate="no">
                <span>
                  {machineName(selected)}
                  {machineDetail(selected) ? ` — ${machineDetail(selected)}` : ''}
                </span>
                <WarrantyBadge
                  withinWarranty={selected.warrantyStatus === 'VALID' ? true : selected.warrantyStatus === 'EXPIRED' ? false : null}
                  warrantyEndsAt={selected.warrantyEndsAt}
                />
              </div>
            )}
          </div>
        )}

        {isOther && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="flex flex-col gap-1.5">
              <span className={label}>Machine</span>
              <input value={machine} onChange={(e) => setMachine(e.target.value)} maxLength={120} placeholder="e.g. Heat pump" className={input} />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className={label}>Model (optional)</span>
              <input value={model} onChange={(e) => setModel(e.target.value)} maxLength={120} className={input} />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className={label}>Serial number (optional)</span>
              <input value={serial} onChange={(e) => setSerial(e.target.value)} maxLength={120} className={input} />
            </label>
          </div>
        )}

        <label className="flex flex-col gap-1.5">
          <span className={label}>What happened?</span>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={4}
            maxLength={4000}
            placeholder="Describe the failure"
            className="rounded-lg border border-[#E8E8E4] bg-white px-3 py-2 text-sm outline-none focus:border-[#1668D6] resize-y"
          />
        </label>

        <div className="flex flex-col gap-2">
          <span className={label}>Photos (optional, up to {MAX_PHOTOS})</span>
          {files.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {files.map((f, i) => (
                <div key={`${f.name}-${i}`} className="relative size-16 rounded-lg overflow-hidden border border-[#E8E8E4]">
                  <img src={previews[i]} alt={f.name} className="size-full object-cover" />
                  <button
                    type="button"
                    onClick={() => setFiles((prev) => prev.filter((_, j) => j !== i))}
                    className="absolute top-0.5 right-0.5 rounded-full bg-black/60 text-white p-0.5 cursor-pointer"
                    title="Remove"
                    disabled={busy}
                  >
                    <X className="size-3" />
                  </button>
                </div>
              ))}
            </div>
          )}
          {files.length < MAX_PHOTOS && (
            <input
              type="file"
              accept="image/*"
              multiple
              value=""
              onChange={(e) => onPickFiles(e.target.files)}
              disabled={busy}
              className="text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-[#EEF4FD] file:px-3 file:py-2 file:text-sm file:font-medium file:text-[#1668D6]"
            />
          )}
        </div>

        {claimOpenMessage && <div className="text-xs text-[#B54708] bg-[#FFF4E5] rounded-lg px-3 py-2">{claimOpenMessage}</div>}
        {problem && !claimOpenMessage && <div className="text-xs text-[#B54708] bg-[#FFF4E5] rounded-lg px-3 py-2">{problem}</div>}
      </div>
    </ReusableModal>
  );
}
