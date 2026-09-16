import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Switch } from '@/Components/ui/switch';
import ReuseableForm from '@/Components/ui/CustomUi/ReuseForm/ReuseableForm';
import { FormInput } from '@/Components/ui/CustomUi/ReuseForm/Form';
import { ILabourRate, IPartItem } from '@/types';
import { INITIAL_LABOUR_RATE, INITIAL_PARTS } from './data';
// import {
//   useUpdateLabourRateMutation,
//   useCreatePartMutation,
//   useUpdatePartMutation,
//   useDeletePartMutation,
// } from '@/redux/features/pricesServices/pricesServicesApi';
// import { tryCatchWrapper } from '@/utils/tryCatchWrapper';

const labourSchema = z.object({
  ratePerHour: z.union([z.string(), z.number()]),
});

const partSchema = z.object({
  name: z.string().min(1, 'Part name is required'),
  type: z.string().min(1, 'Type is required'),
  usualPrice: z.union([z.string(), z.number()]),
});

interface LabourFormValues {
  ratePerHour: string | number;
}
interface PartFormValues {
  name: string;
  type: string;
  usualPrice: string | number;
}

interface LabourPartsTabProps {
  labourRate?: ILabourRate;
  parts?: IPartItem[];
}

export default function LabourPartsTab({
  labourRate: initialLabourRate,
  parts: initialParts,
}: LabourPartsTabProps) {
  // TODO: wire to useUpdateLabourRateMutation, useCreatePartMutation, useUpdatePartMutation once the endpoint exists.
  // const [updateLabourRate] = useUpdateLabourRateMutation();
  // const [createPart] = useCreatePartMutation();
  // const [updatePart] = useUpdatePartMutation();
  // const [deletePart] = useDeletePartMutation();

  const [labourRate, setLabourRate] = useState<ILabourRate>(
    initialLabourRate || INITIAL_LABOUR_RATE
  );
  const [parts, setParts] = useState<IPartItem[]>(initialParts || INITIAL_PARTS);
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const labourForm = useForm<LabourFormValues>({
    resolver: zodResolver(labourSchema),
    defaultValues: {
      ratePerHour: labourRate.ratePerHour,
    },
  });

  const addPartForm = useForm<PartFormValues>({
    resolver: zodResolver(partSchema),
    defaultValues: {
      name: '',
      type: '',
      usualPrice: 0,
    },
  });

  const editPartForm = useForm<PartFormValues>({
    resolver: zodResolver(partSchema),
  });

  const handleStartEdit = (part: IPartItem) => {
    setEditingId(part._id);
    editPartForm.reset({
      name: part.name,
      type: part.type,
      usualPrice: part.usualPrice,
    });
  };

  const handleSaveEdit = (values: PartFormValues) => {
    // const res = await tryCatchWrapper(updatePart, { id: editingId, ...values, usualPrice: Number(values.usualPrice) });
    setParts((prev) =>
      prev.map((item) =>
        item._id === editingId
          ? { ...item, ...values, usualPrice: Number(values.usualPrice) }
          : item
      )
    );
    setEditingId(null);
  };

  const handleToggleActive = (id: string, active: boolean) => {
    // const res = await tryCatchWrapper(updatePart, { id, isActive: active });
    setParts((prev) =>
      prev.map((item) => (item._id === id ? { ...item, isActive: active } : item))
    );
  };

  const handleAddSubmit = (values: PartFormValues) => {
    // const res = await tryCatchWrapper(createPart, { ...values, usualPrice: Number(values.usualPrice), isActive: true });
    const newPart: IPartItem = {
      _id: `part-${Date.now()}`,
      name: values.name,
      type: values.type,
      usualPrice: Number(values.usualPrice),
      isActive: true,
    };
    setParts((prev) => [...prev, newPart]);
    setIsAdding(false);
    addPartForm.reset();
  };

  const handleSaveLabourRate = (values: LabourFormValues) => {
    // const res = await tryCatchWrapper(updateLabourRate, { ratePerHour: Number(values.ratePerHour) });
    setLabourRate((prev) => ({ ...prev, ratePerHour: Number(values.ratePerHour) }));
  };

  return (
    <div className="space-y-6">
      {/* Labour Rate Card */}
      <div className="bg-white rounded-2xl border border-[#E8E8E4] p-6">
        <h3 className="font-semibold text-base text-[#101828] mb-3">Labour rate</h3>
        <ReuseableForm form={labourForm} onSubmit={handleSaveLabourRate}>
          <div className="flex items-center gap-3">
            <span className="text-base font-normal text-[#101828]">€</span>
            <div className="w-28">
              <FormInput
                control={labourForm.control}
                name="ratePerHour"
                type="number"
                className="h-10 text-base font-normal bg-[#F2F4F7] border-transparent rounded-lg focus:bg-white focus:border-[#1668D6]"
              />
            </div>
            <span className="text-sm text-[#6B6D75]">per hour</span>
          </div>
        </ReuseableForm>
        <p className="text-xs text-[#6B6D75] mt-3">
          Used to fill in quote lines automatically when technicians log labour time.
        </p>
      </div>

      {/* Parts List Card */}
      <div className="bg-white rounded-2xl border border-[#E8E8E4] p-6">
        <h3 className="font-semibold text-base text-[#101828] mb-4">Parts list</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm min-w-[540px]">
            <thead>
              <tr className="border-b border-[#E8E8E4] text-[#6B6D75] text-xs uppercase tracking-wider">
                <th className="py-3 px-4 font-medium w-1/3">PART</th>
                <th className="py-3 px-4 font-medium w-1/4">TYPE</th>
                <th className="py-3 px-4 font-medium w-1/4">USUAL PRICE</th>
                <th className="py-3 px-4 font-medium">ACTIVE</th>
                <th className="py-3 px-4 font-medium text-right"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8E8E4]">
              {parts.map((part) => {
                const isEditing = editingId === part._id;

                if (isEditing) {
                  return (
                    <tr key={part._id} className="bg-[#F8F9FA]/60">
                      <td colSpan={5} className="py-3 px-4">
                        <ReuseableForm
                          form={editPartForm}
                          onSubmit={handleSaveEdit}
                        >
                          <div className="flex flex-wrap items-center gap-4">
                            <div className="w-52">
                              <FormInput
                                control={editPartForm.control}
                                name="name"
                                placeholder="Part name"
                                className="h-9 bg-white"
                              />
                            </div>
                            <div className="w-36">
                              <FormInput
                                control={editPartForm.control}
                                name="type"
                                placeholder="Type"
                                className="h-9 bg-white"
                              />
                            </div>
                            <div className="w-32 relative flex items-center">
                              <span className="absolute left-2.5 text-xs text-[#6B6D75]">
                                €
                              </span>
                              <FormInput
                                control={editPartForm.control}
                                name="usualPrice"
                                type="number"
                                placeholder="Price"
                                className="h-9 pl-6 bg-white"
                              />
                            </div>
                            <div className="flex items-center gap-2">
                              <button
                                type="submit"
                                className="bg-[#1668D6] hover:bg-[#1255b0] text-white px-3.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors"
                              >
                                Save
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingId(null)}
                                className="bg-[#F2F4F7] hover:bg-[#E4E7EC] text-[#4B5563] px-3.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        </ReuseableForm>
                      </td>
                    </tr>
                  );
                }

                return (
                  <tr
                    key={part._id}
                    className="hover:bg-[#F9FAFB]/50 transition-colors"
                  >
                    <td className="py-4 px-4 font-semibold text-[#101828]">
                      {part.name}
                    </td>
                    <td className="py-4 px-4 text-[#101828]">{part.type}</td>
                    <td className="py-4 px-4 text-[#101828]">
                      €{part.usualPrice.toFixed(2)}
                    </td>
                    <td className="py-4 px-4">
                      <Switch
                        checked={part.isActive}
                        onCheckedChange={(checked) =>
                          handleToggleActive(part._id, checked)
                        }
                        className="data-[state=checked]:bg-[#1668D6] data-[state=unchecked]:bg-[#E5E7EB]"
                      />
                    </td>
                    <td className="py-4 px-4 text-right">
                      <button
                        onClick={() => handleStartEdit(part)}
                        className="px-3 py-1 text-xs border border-[#E5E7EB] rounded-lg text-[#1F2937] hover:bg-gray-50 font-medium cursor-pointer transition-colors"
                      >
                        Edit
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Add Part Section */}
        {!isAdding ? (
          <button
            type="button"
            onClick={() => {
              setIsAdding(true);
              addPartForm.reset();
            }}
            className="text-[#1668D6] hover:text-[#1255b0] text-sm font-medium flex items-center gap-1 cursor-pointer mt-5 transition-colors"
          >
            + Add a part
          </button>
        ) : (
          <div className="mt-5 pt-4 border-t border-[#E8E8E4]">
            <ReuseableForm form={addPartForm} onSubmit={handleAddSubmit}>
              <div className="flex flex-wrap items-end gap-4">
                <div className="w-full sm:w-56">
                  <label className="block text-xs font-medium text-[#4B5563] mb-1">
                    Part name
                  </label>
                  <FormInput
                    control={addPartForm.control}
                    name="name"
                    placeholder="e.g. Pump seal"
                    className="h-10 bg-[#F8F9FA] border-[#E5E7EB] rounded-lg focus:bg-white"
                  />
                </div>
                <div className="w-full sm:w-48">
                  <label className="block text-xs font-medium text-[#4B5563] mb-1">
                    Type
                  </label>
                  <FormInput
                    control={addPartForm.control}
                    name="type"
                    placeholder="e.g. Pump"
                    className="h-10 bg-[#F8F9FA] border-[#E5E7EB] rounded-lg focus:bg-white"
                  />
                </div>
                <div className="w-full sm:w-36">
                  <label className="block text-xs font-medium text-[#4B5563] mb-1">
                    Usual price
                  </label>
                  <div className="relative flex items-center">
                    <span className="absolute left-3 text-sm text-[#6B6D75]">
                      €
                    </span>
                    <FormInput
                      control={addPartForm.control}
                      name="usualPrice"
                      type="number"
                      placeholder="0.00"
                      className="h-10 pl-7 bg-[#F8F9FA] border-[#E5E7EB] rounded-lg focus:bg-white"
                    />
                  </div>
                </div>
                <div className="flex items-center gap-2 pb-0.5">
                  <button
                    type="submit"
                    className="bg-[#1668D6] hover:bg-[#1255b0] text-white px-5 py-2 rounded-lg text-sm font-medium cursor-pointer transition-colors"
                  >
                    Add
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsAdding(false)}
                    className="bg-[#F2F4F7] hover:bg-[#E4E7EC] text-[#4B5563] px-4 py-2 rounded-lg text-sm font-medium cursor-pointer transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </ReuseableForm>
          </div>
        )}
      </div>
    </div>
  );
}
