export const nameOf = (v: { name: string } | string | null | undefined) => (v && typeof v === 'object' ? v.name : v || '—');

export const toDateInputValue = (d: Date) => {
  const tz = d.getTimezoneOffset() * 60000;
  return new Date(d.getTime() - tz).toISOString().slice(0, 10);
};

export const WEEKDAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export const STATUS_BADGE: Record<string, 'green' | 'amber' | 'red' | 'blue' | 'grey'> = {
  SCHEDULED: 'grey',
  ASSIGNED: 'grey',
  EN_ROUTE: 'blue',
  IN_PROGRESS: 'blue',
  SUBMITTED: 'amber',
  COMPLETED: 'green',
  CANCELLED: 'red',
  MISSED: 'red',
};

export const STATUS_LABEL: Record<string, string> = {
  SCHEDULED: 'Scheduled',
  ASSIGNED: 'Assigned',
  EN_ROUTE: 'En route',
  IN_PROGRESS: 'In progress',
  SUBMITTED: 'Submitted',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled',
  MISSED: 'Missed',
};
