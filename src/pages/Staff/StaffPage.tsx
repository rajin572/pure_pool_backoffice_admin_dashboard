import { useState } from 'react';
import PageWraper from '@/Components/ui/CustomUi/PageWraper';
import ReusableTable, { Column } from '@/Components/ui/CustomUi/ReuseableTable';
import Tag from '@/Components/ui/CustomUi/ReuseTag';
import ConfirmModal from '@/Components/ui/CustomUi/Modal/ConfirmModal';
import SpinLoader from '@/Components/ui/CustomUi/SpinLoader';
import { Button } from '@/Components/ui/button';
import { MoreVertical } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/Components/ui/dropdown-menu';
import { IStaffMember } from '@/types';
import AddStaffModal from '@/Components/Staff/AddStaffModal';
import EditStaffModal from '@/Components/Staff/EditStaffModal';
import { useGetStaffListQuery, useUpdateStaffMutation } from '@/redux/features/staff/staffApi';
import tryCatchWrapper from '@/utils/tryCatchWrapper';

const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('') || '?';

export default function StaffPage() {
  const { data, isFetching, isError, error } = useGetStaffListQuery();
  const [updateStaff] = useUpdateStaffMutation();
  const staffList = data?.data ?? [];

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [staffToSuspend, setStaffToSuspend] = useState<IStaffMember | null>(null);
  const [selectedStaff, setSelectedStaff] = useState<IStaffMember | null>(null);

  const handleSuspendConfirm = async () => {
    if (!staffToSuspend) return;
    const reinstate = staffToSuspend.accountStatus === 'SUSPENDED';
    const res = await tryCatchWrapper(
      updateStaff,
      { params: { id: staffToSuspend._id }, body: { accountStatus: reinstate ? 'APPROVED' : 'SUSPENDED' } },
      {
        toastLoadingMessage: reinstate ? 'Reinstating...' : 'Suspending...',
        toastSuccessMessage: reinstate ? 'Staff member reinstated' : 'Staff member suspended',
      }
    );
    if (res?.success) setStaffToSuspend(null);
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
            {initialsOf(row.name)}
          </div>
          <span className="text-sm font-semibold text-[#1A1A1E]">{row.name}</span>
        </div>
      ),
    },
    {
      header: 'ROLE',
      accessorKey: 'role',
      headerClassName: 'text-xs uppercase text-[#8C8E96] font-semibold tracking-wider py-3.5',
      cellClassName: 'py-4',
      render: (_, row) => {
        if (row.role === 'ADMIN') {
          return (
            <Tag theme="blue" className="bg-[#1668D6] text-white border-0 font-medium px-3.5 py-1 text-xs">
              Admin
            </Tag>
          );
        }
        if (row.role === 'MANAGER') {
          return (
            <Tag theme="blue" className="bg-[#E0EDFB] text-[#1668D6] border-0 font-medium px-3.5 py-1 text-xs">
              Manager
            </Tag>
          );
        }
        return <Tag className="bg-[#F2F2F0] text-[#4B5563] border-0 font-medium px-3.5 py-1 text-xs">Back Office</Tag>;
      },
    },
    {
      header: 'EMAIL',
      accessorKey: 'email',
      headerClassName: 'text-xs uppercase text-[#8C8E96] font-semibold tracking-wider py-3.5',
      cellClassName: 'py-4',
      render: (_, row) => <span className="text-sm text-[#4B5563]">{row.email}</span>,
    },
    {
      header: 'STATUS',
      accessorKey: 'accountStatus',
      headerClassName: 'text-xs uppercase text-[#8C8E96] font-semibold tracking-wider py-3.5',
      cellClassName: 'py-4',
      render: (val) =>
        val === 'SUSPENDED' ? (
          <Tag className="bg-[#FDECEC] text-[#D6493C] border-0 font-medium px-3.5 py-1 text-xs">Suspended</Tag>
        ) : (
          <span className="text-sm text-[#4B5563]">Active</span>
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
              disabled={row.role === 'ADMIN'}
            >
              <MoreVertical className="size-4" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-44 rounded-xl p-1 bg-white border border-[#E8E8E4] shadow-md z-50">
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
              onClick={() => setStaffToSuspend(row)}
              className="text-xs font-medium text-destructive hover:text-destructive cursor-pointer rounded-lg py-2 hover:bg-red-50"
            >
              {row.accountStatus === 'SUSPENDED' ? 'Reinstate' : 'Suspend member'}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ];

  return (
    <>

      <PageWraper
        title="Staff"
        description={<span className="text-[#6B6D75]">Manage the people who can sign in to the back office.</span>}
        actions={
          <Button
            type="button"
            onClick={() => setIsAddModalOpen(true)}
            className="bg-[#1668D6] hover:bg-[#1255B0] text-white rounded-xl px-5 py-2.5 text-sm font-medium gap-1.5 cursor-pointer shadow-none"
          >
            + Invite staff member
          </Button>
        }
      >
        {isFetching ? (
          <div className="py-20 flex justify-center">
            <SpinLoader />
          </div>
        ) : isError ? (
          <div className="py-20 text-center text-sm text-[#D6493C]">
            {(error as { data?: { error?: { message?: string } } })?.data?.error?.message || 'Could not load staff.'}
          </div>
        ) : staffList.length === 0 ? (
          <div className="py-20 text-center text-sm text-[#6B6D75]">No staff accounts yet.</div>
        ) : (
          <div className="bg-white rounded-2xl border border-[#E8E8E4] overflow-hidden">
            <ReusableTable<IStaffMember> data={staffList} columns={columns} pagination={false} />
          </div>
        )}
      </PageWraper>

      <AddStaffModal open={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} />

      <EditStaffModal
        open={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false);
          setSelectedStaff(null);
        }}
        staff={selectedStaff}
      />

      <ConfirmModal<IStaffMember>
        open={!!staffToSuspend}
        onCancel={() => setStaffToSuspend(null)}
        currentRecord={staffToSuspend}
        onConfirm={handleSuspendConfirm}
        title={staffToSuspend?.accountStatus === 'SUSPENDED' ? 'Reinstate staff member' : 'Suspend staff member'}
        description={
          staffToSuspend?.accountStatus === 'SUSPENDED'
            ? `${staffToSuspend?.name} will be able to sign in again.`
            : `${staffToSuspend?.name} will no longer be able to sign in to the back office.`
        }
        confirmText={staffToSuspend?.accountStatus === 'SUSPENDED' ? 'Reinstate' : 'Suspend'}
        cancelText="Cancel"
        variant="danger"
        iconPreset="delete"
      />
    </>
  );
}
