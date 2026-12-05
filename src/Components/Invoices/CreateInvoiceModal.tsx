import { useState } from 'react';
import { useForm } from 'react-hook-form';
import ReusableModal from '@/Components/ui/CustomUi/ReuseableModal';
import { ReuseableForm, FormInput, FormSelect, SelectItem, FormDatePicker, FormTextarea } from '@/Components/ui/CustomUi/ReuseForm/Form';
import { Button } from '@/Components/ui/button';
import { InvoiceKind } from '@/types';
import { useGetCustomersQuery, useGetCustomerByIdQuery } from '@/redux/features/customers/customersApi';
import { useGetNextInvoiceNumberQuery, useCreateInvoiceMutation } from '@/redux/features/invoices/invoicesApi';
import tryCatchWrapper from '@/utils/tryCatchWrapper';
import { toDateOnly } from '@/utils/dateOnly';

const KINDS: { value: InvoiceKind; label: string }[] = [
  { value: 'MANUAL', label: 'Manual / other' },
  { value: 'EXTRA', label: 'Extra work' },
  { value: 'REPAIR', label: 'Repair' },
  { value: 'REPAIR_DEPOSIT', label: 'Repair deposit' },
  { value: 'REPAIR_BALANCE', label: 'Repair balance' },
  { value: 'INSTALLATION', label: 'Installation (yearly plan)' },
  { value: 'RENEWAL', label: 'Renewal (yearly plan)' },
];

export interface CreateInvoiceFormValues {
  customerId: string;
  poolId: string;
  kind: InvoiceKind;
  status: 'DRAFT' | 'ISSUED';
  dueDate?: Date;
  description: string;
  quantity: string;
  unitPrice: string;
  notes: string;
}

interface CreateInvoiceModalProps {
  open: boolean;
  onClose: () => void;
}

export default function CreateInvoiceModal({ open, onClose }: CreateInvoiceModalProps) {
  const [createInvoice, { isLoading }] = useCreateInvoiceMutation();
  const [customerSearch, setCustomerSearch] = useState('');

  const { data: customersData } = useGetCustomersQuery({ search: customerSearch || undefined, limit: 20 }, { skip: !open });
  const customers = customersData?.data ?? [];
  const { data: nextNumberData } = useGetNextInvoiceNumberQuery(undefined, { skip: !open });

  const form = useForm<CreateInvoiceFormValues>({
    defaultValues: {
      customerId: '',
      poolId: '',
      kind: 'MANUAL',
      status: 'ISSUED',
      description: '',
      quantity: '1',
      unitPrice: '',
      notes: '',
    },
  });
  const { control, reset, watch } = form;
  const selectedCustomerId = watch('customerId');

  const { data: customerDetail } = useGetCustomerByIdQuery(selectedCustomerId, { skip: !selectedCustomerId });
  const pools = customerDetail?.data?.pools ?? [];

  const handleClose = () => {
    reset();
    setCustomerSearch('');
    onClose();
  };

  const handleSubmit = async (values: CreateInvoiceFormValues) => {
    const quantity = Number(values.quantity) || 1;
    const unitPrice = Number(values.unitPrice) || 0;
    const res = await tryCatchWrapper(
      createInvoice,
      {
        body: {
          customerId: values.customerId,
          poolId: values.poolId || undefined,
          kind: values.kind,
          status: values.status,
          dueAt: values.dueDate ? toDateOnly(values.dueDate) : undefined,
          items: [{ description: values.description, quantity, unitPrice }],
          notes: values.notes || undefined,
        },
      },
      { toastLoadingMessage: 'Creating invoice...', toastSuccessMessage: 'Invoice created' }
    );
    if (res?.success) handleClose();
  };

  return (
    <ReusableModal
      open={open}
      onOpenChange={(v) => !v && handleClose()}
      title="Create New Invoice"
      description={nextNumberData?.data?.number ? `Next number: ${nextNumberData.data.number}` : 'Issue a new invoice to a customer'}
      maxWidth="sm:max-w-2xl"
    >
      <ReuseableForm form={form} onSubmit={handleSubmit} id="create-invoice-form">
        <div className="space-y-4 py-2">
          <div>
            <label className="text-xs font-medium text-[#6B6D75] block mb-1.5">Customer</label>
            <input
              type="text"
              value={customerSearch}
              onChange={(e) => setCustomerSearch(e.target.value)}
              placeholder="Search customers by name or email..."
              className="w-full h-10 px-3 text-sm rounded-lg bg-[#F4F4F2] border border-[#E8E8E4] text-[#16171A] outline-none mb-2"
            />
            <FormSelect control={control} name="customerId" placeholder="Select a customer" triggerClassName="h-10 text-sm">
              {customers.map((c) => (
                <SelectItem key={c._id} value={c._id}>
                  {c.name} — {c.email}
                </SelectItem>
              ))}
            </FormSelect>
          </div>

          <FormSelect
            control={control}
            name="poolId"
            label="Pool (optional)"
            placeholder={selectedCustomerId ? 'Select a pool' : 'Select a customer first'}
            disabled={!selectedCustomerId}
            triggerClassName="h-10 text-sm"
          >
            {pools.map((p) => (
              <SelectItem key={p._id} value={p._id}>
                {p.name}
              </SelectItem>
            ))}
          </FormSelect>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormSelect control={control} name="kind" label="What For" placeholder="Select kind" triggerClassName="h-10 text-sm">
              {KINDS.map((k) => (
                <SelectItem key={k.value} value={k.value}>
                  {k.label}
                </SelectItem>
              ))}
            </FormSelect>

            <FormSelect control={control} name="status" label="Initial Status" placeholder="Select status" triggerClassName="h-10 text-sm">
              <SelectItem value="ISSUED">Issued (sent now)</SelectItem>
              <SelectItem value="DRAFT">Draft (send later)</SelectItem>
            </FormSelect>
          </div>

          <FormDatePicker control={control} name="dueDate" label="Due Date (optional, defaults to the standard payment term)" placeholder="Select due date" />

          <div className="pt-2 border-t border-[#E8E8E4]">
            <h4 className="text-sm font-semibold text-[#1A1A1E] mb-3">Line Item</h4>
            <div className="space-y-4">
              <FormInput control={control} name="description" label="Item Description" placeholder="e.g. Annual pool maintenance — Essential plan" />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormInput control={control} name="quantity" type="number" label="Quantity" placeholder="e.g. 1" />
                <FormInput control={control} name="unitPrice" type="number" label="Unit Price (€)" placeholder="e.g. 220.00" />
              </div>
            </div>
          </div>

          <FormTextarea control={control} name="notes" label="Internal Notes" placeholder="Additional notes for billing records..." rows={2} />

          <div className="flex justify-end gap-3 pt-4 border-t border-[#E8E8E4]">
            <Button type="button" variant="outline" onClick={handleClose} disabled={isLoading}>
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading || !selectedCustomerId} className="bg-[#1668D6] hover:bg-[#1255B0] text-white">
              {isLoading ? 'Creating...' : 'Create Invoice'}
            </Button>
          </div>
        </div>
      </ReuseableForm>
    </ReusableModal>
  );
}
