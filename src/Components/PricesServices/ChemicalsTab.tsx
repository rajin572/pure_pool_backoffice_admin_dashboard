import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Switch } from '@/Components/ui/switch';
import ReuseableForm from '@/Components/ui/CustomUi/ReuseForm/ReuseableForm';
import {
  FormInput,
  FormSelect,
  SelectItem,
} from '@/Components/ui/CustomUi/ReuseForm/Form';
import { IChemicalItem, ChemicalUnit } from '@/types';
import { INITIAL_CHEMICALS } from './data';
// import {
//   useCreateChemicalMutation,
//   useUpdateChemicalMutation,
//   useDeleteChemicalMutation,
// } from '@/redux/features/pricesServices/pricesServicesApi';
// import { tryCatchWrapper } from '@/utils/tryCatchWrapper';

const chemicalSchema = z.object({
  name: z.string().min(1, 'Chemical name is required'),
  unit: z.enum(['kg', 'L', 'g', 'ml'] as const),
  usualAmount: z.union([z.string(), z.number()]),
});

interface ChemicalFormValues {
  name: string;
  unit: 'kg' | 'L' | 'g' | 'ml';
  usualAmount: string | number;
}

interface ChemicalsTabProps {
  chemicals?: IChemicalItem[];
}

export default function ChemicalsTab({
  chemicals: initialChemicals,
}: ChemicalsTabProps) {
  // TODO: wire to useCreateChemicalMutation, useUpdateChemicalMutation once the endpoint exists.
  // const [createChemical] = useCreateChemicalMutation();
  // const [updateChemical] = useUpdateChemicalMutation();
  // const [deleteChemical] = useDeleteChemicalMutation();

  const [chemicals, setChemicals] = useState<IChemicalItem[]>(
    initialChemicals || INITIAL_CHEMICALS
  );
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const addForm = useForm<ChemicalFormValues>({
    resolver: zodResolver(chemicalSchema),
    defaultValues: {
      name: '',
      unit: 'kg',
      usualAmount: 0,
    },
  });

  const editForm = useForm<ChemicalFormValues>({
    resolver: zodResolver(chemicalSchema),
  });

  const handleStartEdit = (chem: IChemicalItem) => {
    setEditingId(chem._id);
    editForm.reset({
      name: chem.name,
      unit: chem.unit,
      usualAmount: chem.usualAmount,
    });
  };

  const handleSaveEdit = (values: ChemicalFormValues) => {
    // const res = await tryCatchWrapper(updateChemical, { id: editingId, ...values, usualAmount: Number(values.usualAmount) });
    setChemicals((prev) =>
      prev.map((item) =>
        item._id === editingId
          ? { ...item, ...values, usualAmount: Number(values.usualAmount) }
          : item
      )
    );
    setEditingId(null);
  };

  const handleToggleActive = (id: string, active: boolean) => {
    // const res = await tryCatchWrapper(updateChemical, { id, isActive: active });
    setChemicals((prev) =>
      prev.map((item) => (item._id === id ? { ...item, isActive: active } : item))
    );
  };

  const handleAddSubmit = (values: ChemicalFormValues) => {
    // const res = await tryCatchWrapper(createChemical, { ...values, usualAmount: Number(values.usualAmount), isActive: true });
    const newChem: IChemicalItem = {
      _id: `chem-${Date.now()}`,
      name: values.name,
      unit: values.unit as ChemicalUnit,
      usualAmount: Number(values.usualAmount),
      isActive: true,
    };
    setChemicals((prev) => [...prev, newChem]);
    setIsAdding(false);
    addForm.reset();
  };

  return (
    <div className="bg-white rounded-2xl border border-[#E8E8E4] p-6">
      <p className="text-sm text-[#6B6D75] mb-6">
        What technicians record after each visit. Units come from a fixed list — the unit must be set correctly here to avoid errors in the technician app.
      </p>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-[#E8E8E4] text-[#6B6D75] text-xs uppercase tracking-wider">
              <th className="py-3 px-4 font-medium w-1/3">CHEMICAL</th>
              <th className="py-3 px-4 font-medium w-1/4">UNIT</th>
              <th className="py-3 px-4 font-medium w-1/4">USUAL AMOUNT</th>
              <th className="py-3 px-4 font-medium">ACTIVE</th>
              <th className="py-3 px-4 font-medium text-right"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E8E8E4]">
            {chemicals.map((chem) => {
              const isEditing = editingId === chem._id;

              if (isEditing) {
                return (
                  <tr key={chem._id} className="bg-[#F8F9FA]/60">
                    <td colSpan={5} className="py-3 px-4">
                      <ReuseableForm form={editForm} onSubmit={handleSaveEdit}>
                        <div className="flex flex-wrap items-center gap-4">
                          <div className="w-56">
                            <FormInput
                              control={editForm.control}
                              name="name"
                              placeholder="Chemical name"
                              className="h-9 bg-white"
                            />
                          </div>
                          <div className="w-28">
                            <FormSelect
                              control={editForm.control}
                              name="unit"
                              placeholder="Unit"
                              triggerClassName="h-9 bg-white"
                            >
                              <SelectItem value="kg">kg</SelectItem>
                              <SelectItem value="L">L</SelectItem>
                              <SelectItem value="g">g</SelectItem>
                              <SelectItem value="ml">ml</SelectItem>
                            </FormSelect>
                          </div>
                          <div className="w-32">
                            <FormInput
                              control={editForm.control}
                              name="usualAmount"
                              type="number"
                              placeholder="Usual amount"
                              className="h-9 bg-white"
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
                  key={chem._id}
                  className="hover:bg-[#F9FAFB]/50 transition-colors"
                >
                  <td className="py-4 px-4 font-semibold text-[#101828]">
                    {chem.name}
                  </td>
                  <td className="py-4 px-4 text-[#4B5563]">{chem.unit}</td>
                  <td className="py-4 px-4 text-[#101828]">
                    {chem.usualAmount}
                  </td>
                  <td className="py-4 px-4">
                    <Switch
                      checked={chem.isActive}
                      onCheckedChange={(checked) =>
                        handleToggleActive(chem._id, checked)
                      }
                      className="data-[state=checked]:bg-[#1668D6] data-[state=unchecked]:bg-[#E5E7EB]"
                    />
                  </td>
                  <td className="py-4 px-4 text-right">
                    <button
                      onClick={() => handleStartEdit(chem)}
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

      {/* Add Chemical Section */}
      {!isAdding ? (
        <button
          type="button"
          onClick={() => {
            setIsAdding(true);
            addForm.reset({
              name: '',
              unit: 'kg',
              usualAmount: 0,
            });
          }}
          className="text-[#1668D6] hover:text-[#1255b0] text-sm font-medium flex items-center gap-1 cursor-pointer mt-5 transition-colors"
        >
          + Add a chemical
        </button>
      ) : (
        <div className="mt-5 pt-4 border-t border-[#E8E8E4]">
          <ReuseableForm form={addForm} onSubmit={handleAddSubmit}>
            <div className="flex flex-wrap items-end gap-4">
              <div className="w-56">
                <label className="block text-xs font-medium text-[#4B5563] mb-1">
                  Chemical name
                </label>
                <FormInput
                  control={addForm.control}
                  name="name"
                  placeholder="e.g. Chlorine"
                  className="h-10 bg-[#F8F9FA] border-[#E5E7EB] rounded-lg focus:bg-white"
                />
              </div>
              <div className="w-28">
                <label className="block text-xs font-medium text-[#4B5563] mb-1">
                  Unit
                </label>
                <FormSelect
                  control={addForm.control}
                  name="unit"
                  placeholder="Unit"
                  triggerClassName="h-10 bg-[#F8F9FA] border-[#E5E7EB] rounded-lg focus:bg-white"
                >
                  <SelectItem value="kg">kg</SelectItem>
                  <SelectItem value="L">L</SelectItem>
                  <SelectItem value="g">g</SelectItem>
                  <SelectItem value="ml">ml</SelectItem>
                </FormSelect>
              </div>
              <div className="w-36">
                <label className="block text-xs font-medium text-[#4B5563] mb-1">
                  Usual amount
                </label>
                <FormInput
                  control={addForm.control}
                  name="usualAmount"
                  type="number"
                  placeholder="0"
                  className="h-10 bg-[#F8F9FA] border-[#E5E7EB] rounded-lg focus:bg-white"
                />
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
  );
}
