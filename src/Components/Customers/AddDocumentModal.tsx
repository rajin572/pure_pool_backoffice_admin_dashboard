import { useState } from 'react';
import { toast } from 'sonner';
import ReusableModal from '@/Components/ui/CustomUi/ReuseableModal';
import { Button } from '@/Components/ui/button';
import tryCatchWrapper from '@/utils/tryCatchWrapper';
import { uploadFiles } from '@/utils/apiFiles';
import { useCreateDocumentMutation } from '@/redux/features/pools/poolsApi';
import type { IPoolEquipmentItem, IUploadedFile, TDocumentKind, TDocumentVisibility } from '@/types';

export const DOCUMENT_KIND_LABEL: Record<TDocumentKind, string> = {
  MANUAL: 'Manual',
  WARRANTY: 'Warranty',
  CERTIFICATE: 'Certificate',
  REPORT: 'Report',
  CONTRACT: 'Contract',
  INVOICE: 'Invoice',
  OTHER: 'Other',
};

interface Props {
  poolId: string;
  equipment: IPoolEquipmentItem[];
  onClose: () => void;
}

const MAX_BYTES = 10 * 1024 * 1024;

/** Upload the file (`POST /uploads`), then record it against the pool (`POST /documents`). */
export default function AddDocumentModal({ poolId, equipment, onClose }: Props) {
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState('');
  const [kind, setKind] = useState<TDocumentKind>('MANUAL');
  const [visibility, setVisibility] = useState<TDocumentVisibility>('CUSTOMER');
  const [equipmentId, setEquipmentId] = useState('');
  const [uploading, setUploading] = useState(false);
  const [createDocument, { isLoading }] = useCreateDocumentMutation();

  const busy = uploading || isLoading;
  const canSave = !!file && title.trim().length > 0 && !busy;

  const onPick = (f: File | null) => {
    if (f && f.size > MAX_BYTES) {
      toast.error('That file is over 10 MB. Please choose a smaller one.');
      return;
    }
    setFile(f);
    if (f && !title) setTitle(f.name.replace(/\.[^.]+$/, ''));
  };

  const handleSave = async () => {
    if (!file) return;
    setUploading(true);
    let uploaded: IUploadedFile | undefined;
    try {
      uploaded = (await uploadFiles([file], poolId))[0];
    } catch (e) {
      setUploading(false);
      toast.error(e instanceof Error ? e.message : 'Upload failed');
      return;
    }
    setUploading(false);
    if (!uploaded) {
      toast.error('Upload failed');
      return;
    }
    const res = await tryCatchWrapper(
      createDocument,
      {
        body: {
          poolId,
          equipmentId: equipmentId || undefined,
          kind,
          title: title.trim(),
          url: uploaded.url,
          mimeType: uploaded.mimeType,
          visibility,
        },
      },
      { toastLoadingMessage: 'Saving document...', toastSuccessMessage: 'Document added' },
    );
    if (res?.success) onClose();
  };

  const field = 'h-10 rounded-lg border border-[#E8E8E4] bg-white px-3 text-sm text-[#1A1A1E]';
  const label = 'text-xs font-medium text-[#6B6D75]';

  return (
    <ReusableModal
      open
      onOpenChange={(o) => !o && !busy && onClose()}
      title="Add document"
      description="Upload a manual, warranty or certificate for this pool."
      maxWidth="sm:max-w-[520px]"
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={!canSave}>
            {busy ? 'Saving...' : 'Add document'}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <label className="flex flex-col gap-2">
          <span className={label}>File (PDF or image, up to 10 MB)</span>
          <input
            type="file"
            accept="application/pdf,image/*"
            onChange={(e) => onPick(e.target.files?.[0] ?? null)}
            className="text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-[#EEF4FD] file:px-3 file:py-2 file:text-sm file:font-medium file:text-[#1668D6]"
          />
        </label>

        <label className="flex flex-col gap-2">
          <span className={label}>Title</span>
          <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={200} className={field} />
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="flex flex-col gap-2">
            <span className={label}>Kind</span>
            <select value={kind} onChange={(e) => setKind(e.target.value as TDocumentKind)} className={field}>
              {(Object.keys(DOCUMENT_KIND_LABEL) as TDocumentKind[]).map((k) => (
                <option key={k} value={k}>
                  {DOCUMENT_KIND_LABEL[k]}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-2">
            <span className={label}>Who can see it</span>
            <select
              value={visibility}
              onChange={(e) => setVisibility(e.target.value as TDocumentVisibility)}
              className={field}
            >
              <option value="CUSTOMER">Customer and office</option>
              <option value="INTERNAL">Office only</option>
            </select>
          </label>
        </div>

        {equipment.length > 0 && (
          <label className="flex flex-col gap-2">
            <span className={label}>Equipment (optional)</span>
            <select value={equipmentId} onChange={(e) => setEquipmentId(e.target.value)} className={field}>
              <option value="">Not linked to equipment</option>
              {equipment.map((eq) => (
                <option key={eq._id} value={eq._id}>
                  {[eq.type, eq.brand, eq.model].filter(Boolean).join(' · ')}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>
    </ReusableModal>
  );
}
