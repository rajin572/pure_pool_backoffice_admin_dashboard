import { useForm } from 'react-hook-form';
import ReusableModal from '@/Components/ui/CustomUi/ReuseableModal';
import {
  ReuseableForm,
  FormInput,
  FormSelect,
  SelectItem,
  FormDatePicker,
  FormTextarea,
} from '@/Components/ui/CustomUi/ReuseForm/Form';
import { Button } from '@/Components/ui/button';
import { InvoiceStatus } from '@/types';

// TODO: wire to useCreateInvoiceMutation once the endpoint exists.
/*
import { useCreateInvoiceMutation } from '@/redux/features/invoices/invoicesApi';
import tryCatchWrapper from '@/utils/tryCatchWrapper';
*/

export interface CreateInvoiceFormValues {
  invoiceNumber: string;
  customer: string;
  whatFor: string;
  sentDate?: Date;
  dueDate?: Date;
  amount: string;
  status: InvoiceStatus;
  description: string;
  quantity: string;
  unitPrice: string;
  notes: string;
}

interface CreateInvoiceModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export default function CreateInvoiceModal({ open, onClose, onSuccess }: CreateInvoiceModalProps) {
  // TODO: wire to useCreateInvoiceMutation once the endpoint exists.
  /*
  const [createInvoice, { isLoading }] = useCreateInvoiceMutation();
  */
  const isLoading = false;

  const form = useForm<CreateInvoiceFormValues>({
    defaultValues: {
      invoiceNumber: 'INV-2026-343',
      customer: '',
      whatFor: 'Yearly plan',
      sentDate: new Date(),
      dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
      amount: '',
      status: 'Waiting',
      description: '',
      quantity: '1',
      unitPrice: '',
      notes: '',
    },
  });

  const { control, reset } = form;

  const handleSubmit = async (_values: CreateInvoiceFormValues) => {
    // TODO: wire to useCreateInvoiceMutation once the endpoint exists.
    /*
    const payload = {
      invoiceNumber: values.invoiceNumber,
      customer: values.customer,
      whatFor: values.whatFor,
      sentDate: values.sentDate?.toISOString() || '',
      dueDate: values.dueDate?.toISOString() || '',
      amount: values.amount.startsWith('€') ? values.amount : `€${values.amount}`,
      status: values.status,
      notes: values.notes,
      lineItems: [
        {
          description: values.description,
          quantity: values.quantity,
          unitPrice: values.unitPrice,
          total: values.amount,
        },
      ],
    };

    const res = await tryCatchWrapper(
      createInvoice,
      { body: payload },
      { toastLoadingMessage: 'Creating invoice...' }
    );
    if (res?.success) {
      reset();
      onClose();
      onSuccess?.();
    }
    */

    reset();
    onClose();
    onSuccess?.();
  };

  return (
    <ReusableModal
      open={open}
      onOpenChange={(v) => !v && onClose()}
      title="Create New Invoice"
      description="Issue a new invoice to customer for service or maintenance"
      maxWidth="sm:max-w-2xl"
    >
      <ReuseableForm form={form} onSubmit={handleSubmit} id="create-invoice-form">
        <div className="space-y-4 py-2">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormInput
              control={control}
              name="invoiceNumber"
              label="Invoice Number"
              placeholder="e.g. INV-2026-343"
            />
            <FormSelect
              control={control}
              name="customer"
              label="Customer"
              placeholder="Select customer"
            >
              <SelectItem value="Club Náutico">Club Náutico</SelectItem>
              <SelectItem value="Hotel Castellana">Hotel Castellana</SelectItem>
              <SelectItem value="Isabel Castro">Isabel Castro</SelectItem>
              <SelectItem value="Ana Torres">Ana Torres</SelectItem>
              <SelectItem value="Miramar Hotel">Miramar Hotel</SelectItem>
              <SelectItem value="Pedro Sánchez">Pedro Sánchez</SelectItem>
              <SelectItem value="Residencial Las Acacias">Residencial Las Acacias</SelectItem>
              <SelectItem value="Fernando Díaz">Fernando Díaz</SelectItem>
            </FormSelect>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormSelect
              control={control}
              name="whatFor"
              label="What For"
              placeholder="Select service type"
            >
              <SelectItem value="Yearly plan">Yearly plan</SelectItem>
              <SelectItem value="Repair">Repair</SelectItem>
              <SelectItem value="Extra work">Extra work</SelectItem>
              <SelectItem value="Chemical supply">Chemical supply</SelectItem>
            </FormSelect>

            <FormSelect
              control={control}
              name="status"
              label="Initial Status"
              placeholder="Select status"
            >
              <SelectItem value="Waiting">Waiting</SelectItem>
              <SelectItem value="Overdue">Overdue</SelectItem>
              <SelectItem value="Paid">Paid</SelectItem>
            </FormSelect>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormDatePicker
              control={control}
              name="sentDate"
              label="Sent Date"
              placeholder="Select sent date"
            />
            <FormDatePicker
              control={control}
              name="dueDate"
              label="Due Date"
              placeholder="Select due date"
            />
          </div>

          <div className="pt-2 border-t border-[#E8E8E4]">
            <h4 className="text-sm font-semibold text-[#1A1A1E] mb-3">Line Item Details</h4>
            <div className="space-y-4">
              <FormInput
                control={control}
                name="description"
                label="Item Description"
                placeholder="e.g. Annual pool maintenance — Essential plan"
              />

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <FormInput
                  control={control}
                  name="quantity"
                  label="Quantity"
                  placeholder="e.g. 1 or 12 months"
                />
                <FormInput
                  control={control}
                  name="unitPrice"
                  label="Unit Price (€)"
                  placeholder="e.g. €220.00"
                />
                <FormInput
                  control={control}
                  name="amount"
                  label="Total Amount (€)"
                  placeholder="e.g. €2,640.00"
                />
              </div>
            </div>
          </div>

          <FormTextarea
            control={control}
            name="notes"
            label="Internal Notes"
            placeholder="Additional notes for billing records..."
            rows={2}
          />

          <div className="flex justify-end gap-3 pt-4 border-t border-[#E8E8E4]">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isLoading}
              className="bg-[#1668D6] hover:bg-[#1255B0] text-white"
            >
              Create Invoice
            </Button>
          </div>
        </div>
      </ReuseableForm>
    </ReusableModal>
  );
}

