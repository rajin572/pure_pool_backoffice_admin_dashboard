import { useState } from 'react';
import EmergencyBanner from '@/Components/ui/CustomUi/EmergencyBanner';
import PageWraper from '@/Components/ui/CustomUi/PageWraper';
import ReusableTable, { Column } from '@/Components/ui/CustomUi/ReuseableTable';
import Tag from '@/Components/ui/CustomUi/ReuseTag';
import ConfirmModal from '@/Components/ui/CustomUi/Modal/ConfirmModal';
import { Button } from '@/Components/ui/button';
import { MoreVertical } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/Components/ui/dropdown-menu';
import { IStaffMember } from '@/types';
import { INITIAL_STAFF_MEMBERS } from '@/Components/Staff/data';
import AddStaffModal from '@/Components/Staff/AddStaffModal';
import EditStaffModal from '@/Components/Staff/EditStaffModal';

// TODO: wire to useGetStaffListQuery and useDeleteStaffMutation once the endpoint exists.
/*
import {
  useGetStaffListQuery,
  useDeleteStaffMutation,
} from '@/redux/features/staff/staffApi';
import tryCatchWrapper from '@/utils/tryCatchWrapper';
*/

export default function StaffPage() {
  // TODO: wire to useGetStaffListQuery once endpoint exists.
  /*
  const { data, isFetching } = useGetStaffListQuery();
  const [deleteStaffMutation] = useDeleteStaffMutation();
  */

  // Fallback to local static array matching Pure Pool Backoffice.png
  const [staffList, setStaffList] = useState<IStaffMember[]>(INITIAL_STAFF_MEMBERS);

  // Modals state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState<IStaffMember | null>(null);

  const handleStaffAdded = (newStaff: IStaffMember) => {
    setStaffList((prev) => [newStaff, ...prev]);
  };

  const handleStaffUpdated = (updatedStaff: IStaffMember) => {
    setStaffList((prev) =>
      prev.map((s) => (s._id === updatedStaff._id ? updatedStaff : s))
    );
  };

  const handleDeleteConfirm = async () => {
    if (!selectedStaff) return;

    // TODO: wire to useDeleteStaffMutation once endpoint exists.
    /*
    const res = await tryCatchWrapper(
      deleteStaffMutation,
      { params: { id: selectedStaff._id } },
      { toastLoadingMessage: 'Removing staff member...', toastSuccessMessage: 'Staff member removed' }
    );
    if (res?.success) {
      setIsDeleteModalOpen(false);
      setSelectedStaff(null);
      return;
    }
    */

    setStaffList((prev) => prev.filter((s) => s._id !== selectedStaff._id));
    setIsDeleteModalOpen(false);
    setSelectedStaff(null);
  };

  const columns: Column<IStaffMember>[] = [
    {
      header: 'NAME',
      accessorKey: 'name',
      headerClassName: 'text-xs uppercase text-[#8C8E96] font-semibold tracking-wider py-3.5',
      cellClassName: 'py-4',
      render: (_, row) => (
        <div className="flex items-center gap-3">
          <div className="size-9 rounded-full bg-[#E0EDFB] text-[#1668D6] font-semibold text-xs flex items-center justify-center shrink-0">
            {row.initials}
          </div>
          <span className="text-sm font-semibold text-[#1A1A1E]">
            {row.name}
          </span>
        </div>
      ),
    },
    {
      header: 'ROLE',
      accessorKey: 'role',
      headerClassName: 'text-xs uppercase text-[#8C8E96] font-semibold tracking-wider py-3.5',
      cellClassName: 'py-4',
      render: (_, row) => {
        if (row.role === 'Manager') {
          return (
            <Tag
              theme="blue"
              className="bg-[#E0EDFB] text-[#1668D6] border-0 font-medium px-3.5 py-1 text-xs"
            >
              Manager
            </Tag>
          );
        }
        return (
          <Tag
            className="bg-[#F2F2F0] text-[#4B5563] border-0 font-medium px-3.5 py-1 text-xs"
          >
            Back Office
          </Tag>
        );
      },
    },
    {
      header: 'EMAIL',
      accessorKey: 'email',
      headerClassName: 'text-xs uppercase text-[#8C8E96] font-semibold tracking-wider py-3.5',
      cellClassName: 'py-4',
      render: (_, row) => (
        <span className="text-sm text-[#4B5563]">{row.email}</span>
      ),
    },
    {
      header: '',
      accessorKey: '_id',
      headerClassName: 'w-12',
      cellClassName: 'text-right pr-4 py-4',
      render: (_, row) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="p-1.5 rounded-lg hover:bg-gray-100 text-[#8C8E96] hover:text-[#1A1A1E] transition-colors cursor-pointer inline-flex items-center justify-center"
              title="Actions"
            >
              <MoreVertical className="size-4" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            className="w-40 rounded-xl p-1 bg-white border border-[#E8E8E4] shadow-md z-50"
          >
            <DropdownMenuItem
              onClick={() => {
                setSelectedStaff(row);
                setIsEditModalOpen(true);
              }}
              className="text-xs font-medium cursor-pointer rounded-lg py-2 text-[#1A1A1E] hover:bg-gray-50"
            >
              Edit member
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => {
                setSelectedStaff(row);
                setIsDeleteModalOpen(true);
              }}
              className="text-xs font-medium text-destructive hover:text-destructive cursor-pointer rounded-lg py-2 hover:bg-red-50"
            >
              Remove member
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ];

  return (
    <>
      <EmergencyBanner viewHref="/admin/emergency/1" />

      <PageWraper
        title="Staff"
        description={
          <span className="text-[#6B6D75]">
            Manage the people who can sign in to the back office.
          </span>
        }
        actions={
          <Button
            type="button"
            onClick={() => setIsAddModalOpen(true)}
            className="bg-[#1668D6] hover:bg-[#1255B0] text-white rounded-xl px-5 py-2.5 text-sm font-medium gap-1.5 cursor-pointer shadow-none"
          >
            + Add staff member
          </Button>
        }
      >
        <div className="bg-white rounded-2xl border border-[#E8E8E4] overflow-hidden">
          <ReusableTable<IStaffMember>
            data={staffList}
            columns={columns}
            pagination={false}
          />
        </div>
      </PageWraper>

      {/* Add Staff Modal */}
      <AddStaffModal
        open={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onStaffAdded={handleStaffAdded}
      />

      {/* Edit Staff Modal */}
      <EditStaffModal
        open={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false);
          setSelectedStaff(null);
        }}
        staff={selectedStaff}
        onStaffUpdated={handleStaffUpdated}
      />

      {/* Confirm Remove Modal */}
      <ConfirmModal<IStaffMember>
        open={isDeleteModalOpen}
        onCancel={() => {
          setIsDeleteModalOpen(false);
          setSelectedStaff(null);
        }}
        currentRecord={selectedStaff}
        onConfirm={handleDeleteConfirm}
        title="Remove Staff Member"
        description={`Are you sure you want to remove ${selectedStaff?.name} from staff? They will lose access to the back office.`}
        confirmText="Remove"
        cancelText="Cancel"
        variant="danger"
        iconPreset="delete"
      />
    </>
  );
}
