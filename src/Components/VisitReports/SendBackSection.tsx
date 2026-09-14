import { useForm } from 'react-hook-form';
import { ReuseableForm, FormCheckbox, FormTextarea } from '@/Components/ui/CustomUi/ReuseForm/Form';
import { Button } from '@/Components/ui/button';

export interface SendBackFormData {
  notEnoughPhotos: boolean;
  readingsLookWrong: boolean;
  workNotFinished: boolean;
  visitTooShort: boolean;
  somethingElse: boolean;
  message: string;
}

interface SendBackSectionProps {
  technicianName: string;
  onCancel: () => void;
  onSubmit: (data: SendBackFormData) => void;
}

export default function SendBackSection({
  technicianName,
  onCancel,
  onSubmit,
}: SendBackSectionProps) {
  const form = useForm<SendBackFormData>({
    defaultValues: {
      notEnoughPhotos: false,
      readingsLookWrong: false,
      workNotFinished: false,
      visitTooShort: false,
      somethingElse: false,
      message: '',
    },
  });

  const { control, watch } = form;
  const values = watch();
  const hasReasonSelected =
    values.notEnoughPhotos ||
    values.readingsLookWrong ||
    values.workNotFinished ||
    values.visitTooShort ||
    values.somethingElse ||
    Boolean(values.message?.trim());

  const techFirstName = technicianName.split(' ')[0] || technicianName;

  return (
    <div className="pt-6 mt-6 border-t border-[#E8E8E4]">
      <h3 className="text-base font-semibold text-[#16171A] mb-4">
        Send back to {technicianName}
      </h3>

      <ReuseableForm form={form} onSubmit={onSubmit} className="space-y-5">
        <div>
          <label className="block text-sm font-medium text-[#3A3B40] mb-3">
            What needs sorting?
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-3 gap-x-8 max-w-xl">
            <FormCheckbox
              control={control}
              name="notEnoughPhotos"
              label={<span className="text-sm text-[#16171A]">Not enough photos</span>}
            />
            <FormCheckbox
              control={control}
              name="readingsLookWrong"
              label={<span className="text-sm text-[#16171A]">Readings look wrong</span>}
            />
            <FormCheckbox
              control={control}
              name="workNotFinished"
              label={<span className="text-sm text-[#16171A]">Work not finished</span>}
            />
            <FormCheckbox
              control={control}
              name="visitTooShort"
              label={<span className="text-sm text-[#16171A]">Visit too short</span>}
            />
            <FormCheckbox
              control={control}
              name="somethingElse"
              label={<span className="text-sm text-[#16171A]">Something else</span>}
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-[#3A3B40] mb-2">
            Message to {technicianName}
          </label>
          <FormTextarea
            control={control}
            name="message"
            placeholder="Explain what needs to be fixed..."
            rows={4}
            inputClassName="w-full bg-white border border-[#E8E8E4] rounded-xl text-sm p-3.5 focus:border-[#1668D6] focus:ring-0 resize-none"
          />
        </div>

        <div className="flex items-center gap-3 pt-2">
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            className="px-5 py-2.5 h-auto text-sm font-medium bg-[#F4F4F2] hover:bg-[#E8E8E4] border-[#E8E8E4] text-[#16171A] rounded-xl"
          >
            Cancel
          </Button>

          <Button
            type="submit"
            disabled={!hasReasonSelected}
            className={`px-5 py-2.5 h-auto text-sm font-medium rounded-xl transition-colors ${hasReasonSelected
                ? 'bg-[#1668D6] hover:bg-[#1255B0] text-white'
                : 'bg-[#C2DCFA] text-white cursor-not-allowed hover:bg-[#C2DCFA]'
              }`}
          >
            Send back to {techFirstName}
          </Button>
        </div>
      </ReuseableForm>
    </div>
  );
}

