import { useGetStaffListQuery } from '@/redux/features/staff/staffApi';
import { useGetTechniciansQuery } from '@/redux/features/technicians/techniciansApi';
import useUserData from '@/hooks/useUserData';

export interface IPersonOption {
  id: string;
  name: string;
  role: string;
}

/** Staff + technicians as a flat, selectable people list (for new conversations/groups), excluding the signed-in user. */
export function usePeopleOptions(): IPersonOption[] {
  const me = useUserData();
  const { data: staffRes } = useGetStaffListQuery();
  const { data: techRes } = useGetTechniciansQuery();

  const staff: IPersonOption[] = (staffRes?.data ?? []).map((s) => ({ id: s._id, name: s.name, role: s.role }));
  const technicians: IPersonOption[] = (techRes?.data ?? [])
    .filter((t) => t.userId)
    .map((t) => ({ id: t.userId!._id, name: t.userId!.name, role: 'TECHNICIAN' }));

  return [...staff, ...technicians].filter((p) => p.id !== me?.userId);
}
