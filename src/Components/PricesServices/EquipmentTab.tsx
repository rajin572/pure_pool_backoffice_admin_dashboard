import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Pencil, Check, X } from 'lucide-react';
import { Switch } from '@/Components/ui/switch';
import ReuseableForm from '@/Components/ui/CustomUi/ReuseForm/ReuseableForm';
import { FormInput } from '@/Components/ui/CustomUi/ReuseForm/Form';
import { IEquipmentItem } from '@/types';
import { INITIAL_EQUIPMENT_TYPES, INITIAL_EQUIPMENT_BRANDS } from './data';
// import {
//   useCreateEquipmentMutation,
//   useUpdateEquipmentMutation,
//   useDeleteEquipmentMutation,
// } from '@/redux/features/pricesServices/pricesServicesApi';
// import { tryCatchWrapper } from '@/utils/tryCatchWrapper';

const equipmentSchema = z.object({
  name: z.string().min(1, 'Name is required'),
});

type EquipmentFormValues = z.infer<typeof equipmentSchema>;

interface EquipmentTabProps {
  types?: IEquipmentItem[];
  brands?: IEquipmentItem[];
}

export default function EquipmentTab({
  types: initialTypes,
  brands: initialBrands,
}: EquipmentTabProps) {
  // TODO: wire to useCreateEquipmentMutation, useUpdateEquipmentMutation once the endpoint exists.
  // const [createEquipment] = useCreateEquipmentMutation();
  // const [updateEquipment] = useUpdateEquipmentMutation();
  // const [deleteEquipment] = useDeleteEquipmentMutation();

  const [types, setTypes] = useState<IEquipmentItem[]>(
    initialTypes || INITIAL_EQUIPMENT_TYPES
  );
  const [brands, setBrands] = useState<IEquipmentItem[]>(
    initialBrands || INITIAL_EQUIPMENT_BRANDS
  );

  // Types states
  const [editingTypeId, setEditingTypeId] = useState<string | null>(null);
  const [isAddingType, setIsAddingType] = useState(false);

  // Brands states
  const [editingBrandId, setEditingBrandId] = useState<string | null>(null);
  const [isAddingBrand, setIsAddingBrand] = useState(false);

  // Forms
  const editTypeForm = useForm<EquipmentFormValues>({
    resolver: zodResolver(equipmentSchema),
  });
  const addTypeForm = useForm<EquipmentFormValues>({
    resolver: zodResolver(equipmentSchema),
    defaultValues: { name: '' },
  });

  const editBrandForm = useForm<EquipmentFormValues>({
    resolver: zodResolver(equipmentSchema),
  });
  const addBrandForm = useForm<EquipmentFormValues>({
    resolver: zodResolver(equipmentSchema),
    defaultValues: { name: '' },
  });

  // Type handlers
  const handleStartEditType = (item: IEquipmentItem) => {
    setEditingTypeId(item._id);
    editTypeForm.reset({ name: item.name });
  };

  const handleSaveEditType = (values: EquipmentFormValues) => {
    // const res = await tryCatchWrapper(updateEquipment, { id: editingTypeId, name: values.name });
    setTypes((prev) =>
      prev.map((item) =>
        item._id === editingTypeId ? { ...item, name: values.name } : item
      )
    );
    setEditingTypeId(null);
  };

  const handleToggleType = (id: string, active: boolean) => {
    // const res = await tryCatchWrapper(updateEquipment, { id, isActive: active });
    setTypes((prev) =>
      prev.map((item) => (item._id === id ? { ...item, isActive: active } : item))
    );
  };

  const handleAddType = (values: EquipmentFormValues) => {
    // const res = await tryCatchWrapper(createEquipment, { name: values.name, category: 'type', isActive: true });
    const newItem: IEquipmentItem = {
      _id: `eq-type-${Date.now()}`,
      name: values.name,
      category: 'type',
      isActive: true,
    };
    setTypes((prev) => [...prev, newItem]);
    setIsAddingType(false);
    addTypeForm.reset();
  };

  // Brand handlers
  const handleStartEditBrand = (item: IEquipmentItem) => {
    setEditingBrandId(item._id);
    editBrandForm.reset({ name: item.name });
  };

  const handleSaveEditBrand = (values: EquipmentFormValues) => {
    // const res = await tryCatchWrapper(updateEquipment, { id: editingBrandId, name: values.name });
    setBrands((prev) =>
      prev.map((item) =>
        item._id === editingBrandId ? { ...item, name: values.name } : item
      )
    );
    setEditingBrandId(null);
  };

  const handleToggleBrand = (id: string, active: boolean) => {
    // const res = await tryCatchWrapper(updateEquipment, { id, isActive: active });
    setBrands((prev) =>
      prev.map((item) => (item._id === id ? { ...item, isActive: active } : item))
    );
  };

  const handleAddBrand = (values: EquipmentFormValues) => {
    // const res = await tryCatchWrapper(createEquipment, { name: values.name, category: 'brand', isActive: true });
    const newItem: IEquipmentItem = {
      _id: `eq-brand-${Date.now()}`,
      name: values.name,
      category: 'brand',
      isActive: true,
    };
    setBrands((prev) => [...prev, newItem]);
    setIsAddingBrand(false);
    addBrandForm.reset();
  };

  return (
    <div className="bg-white rounded-2xl border border-[#E8E8E4] p-6">
      <p className="text-sm text-[#6B6D75] mb-6">
        These fill the dropdowns when a technician registers equipment on a pool. Items already in use can be turned off but not deleted.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        {/* TYPES COLUMN */}
        <div>
          <h4 className="text-xs font-semibold tracking-wider text-[#6B6D75] uppercase mb-3">
            TYPES
          </h4>
          <div className="space-y-2">
            {types.map((item) => {
              const isEditing = editingTypeId === item._id;

              if (isEditing) {
                return (
                  <div
                    key={item._id}
                    className="p-1 rounded-lg bg-[#F8F9FA]"
                  >
                    <ReuseableForm
                      form={editTypeForm}
                      onSubmit={handleSaveEditType}
                    >
                      <div className="flex items-center gap-2">
                        <div className="flex-1">
                          <FormInput
                            control={editTypeForm.control}
                            name="name"
                            placeholder="Type name"
                            className="h-9 bg-white"
                          />
                        </div>
                        <button
                          type="submit"
                          className="size-8 flex items-center justify-center rounded-lg bg-[#1668D6] text-white hover:bg-[#1255b0] transition-colors cursor-pointer"
                        >
                          <Check className="size-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingTypeId(null)}
                          className="size-8 flex items-center justify-center rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors cursor-pointer"
                        >
                          <X className="size-4" />
                        </button>
                      </div>
                    </ReuseableForm>
                  </div>
                );
              }

              return (
                <div
                  key={item._id}
                  className="py-2.5 px-3 flex items-center justify-between border-b border-[#F2F4F7] hover:bg-[#F9FAFB] rounded-lg transition-colors"
                >
                  <span className="text-sm font-medium text-[#101828]">
                    {item.name}
                  </span>
                  <div className="flex items-center gap-3">
                    <Switch
                      checked={item.isActive}
                      onCheckedChange={(checked) =>
                        handleToggleType(item._id, checked)
                      }
                      className="data-[state=checked]:bg-[#1668D6] data-[state=unchecked]:bg-[#E5E7EB]"
                    />
                    <button
                      type="button"
                      onClick={() => handleStartEditType(item)}
                      className="p-1 text-[#9CA3AF] hover:text-[#111827] transition-colors cursor-pointer"
                    >
                      <Pencil className="size-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Add Type */}
          {!isAddingType ? (
            <button
              type="button"
              onClick={() => {
                setIsAddingType(true);
                addTypeForm.reset();
              }}
              className="text-[#1668D6] hover:text-[#1255b0] text-sm font-medium flex items-center gap-1 cursor-pointer mt-4 transition-colors"
            >
              + Add type
            </button>
          ) : (
            <div className="mt-3 p-2 bg-[#F8F9FA] rounded-lg border border-[#E8E8E4]">
              <ReuseableForm form={addTypeForm} onSubmit={handleAddType}>
                <div className="flex items-center gap-2">
                  <div className="flex-1">
                    <FormInput
                      control={addTypeForm.control}
                      name="name"
                      placeholder="Name"
                      className="h-9 bg-white"
                    />
                  </div>
                  <button
                    type="submit"
                    className="bg-[#1668D6] hover:bg-[#1255b0] text-white px-3.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors"
                  >
                    Add
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsAddingType(false)}
                    className="bg-[#F2F4F7] hover:bg-[#E4E7EC] text-[#4B5563] px-3.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </ReuseableForm>
            </div>
          )}
        </div>

        {/* BRANDS COLUMN */}
        <div>
          <h4 className="text-xs font-semibold tracking-wider text-[#6B6D75] uppercase mb-3">
            BRANDS
          </h4>
          <div className="space-y-2">
            {brands.map((item) => {
              const isEditing = editingBrandId === item._id;

              if (isEditing) {
                return (
                  <div
                    key={item._id}
                    className="p-1 rounded-lg bg-[#F8F9FA]"
                  >
                    <ReuseableForm
                      form={editBrandForm}
                      onSubmit={handleSaveEditBrand}
                    >
                      <div className="flex items-center gap-2">
                        <div className="flex-1">
                          <FormInput
                            control={editBrandForm.control}
                            name="name"
                            placeholder="Brand name"
                            className="h-9 bg-white"
                          />
                        </div>
                        <button
                          type="submit"
                          className="size-8 flex items-center justify-center rounded-lg bg-[#1668D6] text-white hover:bg-[#1255b0] transition-colors cursor-pointer"
                        >
                          <Check className="size-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingBrandId(null)}
                          className="size-8 flex items-center justify-center rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors cursor-pointer"
                        >
                          <X className="size-4" />
                        </button>
                      </div>
                    </ReuseableForm>
                  </div>
                );
              }

              return (
                <div
                  key={item._id}
                  className="py-2.5 px-3 flex items-center justify-between border-b border-[#F2F4F7] hover:bg-[#F9FAFB] rounded-lg transition-colors"
                >
                  <span className="text-sm font-medium text-[#101828]">
                    {item.name}
                  </span>
                  <div className="flex items-center gap-3">
                    <Switch
                      checked={item.isActive}
                      onCheckedChange={(checked) =>
                        handleToggleBrand(item._id, checked)
                      }
                      className="data-[state=checked]:bg-[#1668D6] data-[state=unchecked]:bg-[#E5E7EB]"
                    />
                    <button
                      type="button"
                      onClick={() => handleStartEditBrand(item)}
                      className="p-1 text-[#9CA3AF] hover:text-[#111827] transition-colors cursor-pointer"
                    >
                      <Pencil className="size-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Add Brand */}
          {!isAddingBrand ? (
            <button
              type="button"
              onClick={() => {
                setIsAddingBrand(true);
                addBrandForm.reset();
              }}
              className="text-[#1668D6] hover:text-[#1255b0] text-sm font-medium flex items-center gap-1 cursor-pointer mt-4 transition-colors"
            >
              + Add brand
            </button>
          ) : (
            <div className="mt-3 p-2 bg-[#F8F9FA] rounded-lg border border-[#E8E8E4]">
              <ReuseableForm form={addBrandForm} onSubmit={handleAddBrand}>
                <div className="flex items-center gap-2">
                  <div className="flex-1">
                    <FormInput
                      control={addBrandForm.control}
                      name="name"
                      placeholder="Name"
                      className="h-9 bg-white"
                    />
                  </div>
                  <button
                    type="submit"
                    className="bg-[#1668D6] hover:bg-[#1255b0] text-white px-3.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors"
                  >
                    Add
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsAddingBrand(false)}
                    className="bg-[#F2F4F7] hover:bg-[#E4E7EC] text-[#4B5563] px-3.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </ReuseableForm>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

