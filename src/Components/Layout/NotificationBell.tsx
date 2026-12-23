import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, CheckCheck } from 'lucide-react';
import SpinLoader from '../ui/CustomUi/SpinLoader';
import tryCatchWrapper from '@/utils/tryCatchWrapper';
import {
  useGetNotificationsQuery,
  useGetUnreadNotificationCountQuery,
  useReadAllNotificationsMutation,
  useReadNotificationMutation,
} from '@/redux/features/notifications/notificationsApi';
import { INotification } from '@/types';

const POLL_MS = 60_000;

/** Where each `resourceType` the backend notifies about lives in the admin app. */
const RESOURCE_PATH: Record<string, (id?: string) => string | null> = {
  Incident: (id) => (id ? `/admin/emergency/${id}` : '/admin/emergency'),
  Quote: (id) => (id ? `/admin/quotes/${id}` : '/admin/quotes'),
  Signup: (id) => (id ? `/admin/signups/${id}` : '/admin/signups'),
  ServiceRequest: (id) => (id ? `/admin/requests/${id}` : '/admin/requests'),
  PoolCorrection: () => '/admin/pool-corrections',
  Contract: (id) => (id ? `/admin/contracts/${id}` : '/admin/contracts'),
  Invoice: (id) => (id ? `/admin/invoices/${id}` : '/admin/invoices'),
  Lead: () => '/admin/leads',
  PendingCharge: () => '/admin/pending-charges',
  Visit: () => '/admin/schedule',
  WarrantyClaim: (id) => (id ? `/admin/warranty/${id}` : '/admin/warranty'),
};

const timeAgo = (iso: string) => {
  const minutes = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? '' : 's'} ago`;
  const days = Math.floor(hours / 24);
  return `${days} day${days === 1 ? '' : 's'} ago`;
};

const NotificationBell = () => {
  const navigate = useNavigate();
  const rootRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);

  // Badge: always on (cheap), refreshed every minute and whenever a socket event invalidates the tag.
  const { data: countData } = useGetUnreadNotificationCountQuery(undefined, {
    pollingInterval: POLL_MS,
    skipPollingIfUnfocused: true,
  });
  // List: only fetched while the panel is open.
  const { data, isLoading, isError, error, refetch } = useGetNotificationsQuery(
    { page: 1, limit: 10 },
    { skip: !open },
  );
  const [readOne] = useReadNotificationMutation();
  const [readAll, { isLoading: markingAll }] = useReadAllNotificationsMutation();

  const unread = data?.meta?.unread ?? countData?.data?.unread ?? 0;
  const items = data?.data ?? [];
  const errorText =
    (error as { data?: { error?: { message?: string } } } | undefined)?.data?.error?.message ??
    "We couldn't load your notifications.";

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const handleOpen = async (n: INotification) => {
    if (!n.readAt) {
      await tryCatchWrapper(readOne, { params: { id: n._id } }, { showToast: false });
    }
    const path = n.resourceType ? RESOURCE_PATH[n.resourceType]?.(n.resourceId) : null;
    if (path) {
      setOpen(false);
      navigate(path);
    }
  };

  const handleReadAll = () =>
    tryCatchWrapper(readAll, undefined, {
      toastLoadingMessage: 'Marking as read...',
      toastSuccessMessage: 'All notifications marked as read',
    });

  return (
    <div className="relative" ref={rootRef}>
      <button
        type="button"
        aria-label={unread > 0 ? `Notifications, ${unread} unread` : 'Notifications'}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="relative p-1.5 rounded-full hover:bg-muted transition-colors cursor-pointer"
      >
        <Bell className="size-4.5 text-[#4B5563]" />
        {unread > 0 && (
          <span className="absolute -top-0.5 -right-1 min-w-4 h-4 px-1 bg-[#D92D20] rounded-full text-[10px] text-white font-bold flex items-center justify-center">
            {unread > 99 ? '99+' : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-72 sm:w-80 max-w-[calc(100vw-2rem)] bg-popover text-popover-foreground rounded-md border border-border shadow-md z-50">
          <div className="px-4 py-3 flex items-start justify-between gap-2">
            <div>
              <p className="font-bold text-base-color text-lg leading-tight">Notifications</p>
              <p className="text-xs text-secondbase-color">{unread} unread</p>
            </div>
            <button
              type="button"
              onClick={handleReadAll}
              disabled={unread === 0 || markingAll}
              className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-secondary-color disabled:text-slate-300 disabled:cursor-not-allowed cursor-pointer"
            >
              <CheckCheck className="size-3.5" />
              Mark all as read
            </button>
          </div>
          <div className="h-px bg-border" />
          <div className="max-h-[40vh] overflow-y-auto">
            {isLoading && (
              <div className="py-8 flex justify-center">
                <SpinLoader />
              </div>
            )}
            {isError && (
              <div className="px-4 py-6 text-center text-xs text-secondbase-color">
                <p>{errorText}</p>
                <button type="button" onClick={refetch} className="mt-2 font-semibold text-secondary-color cursor-pointer">
                  Try again
                </button>
              </div>
            )}
            {!isLoading && !isError && items.length === 0 && (
              <p className="px-4 py-8 text-center text-xs text-secondbase-color">You&apos;re all caught up. No notifications yet.</p>
            )}
            {!isError &&
              items.map((n) => (
                <button
                  key={n._id}
                  type="button"
                  onClick={() => handleOpen(n)}
                  className={`w-full text-left flex gap-3 px-4 py-3 hover:bg-muted/50 transition-colors cursor-pointer ${n.readAt ? '' : 'bg-blue-50/60'}`}
                >
                  <span
                    aria-hidden
                    className={`mt-1.5 size-2 rounded-full shrink-0 ${n.readAt ? 'bg-transparent' : 'bg-secondary-color'}`}
                  />
                  <span className="flex-1 min-w-0">
                    <span className={`block text-xs leading-snug ${n.readAt ? 'font-medium' : 'font-bold'} text-base-color`}>
                      {n.title}
                    </span>
                    {n.body && <span className="block text-xs text-secondbase-color mt-0.5 leading-snug">{n.body}</span>}
                    <span className="block text-[10px] text-secondbase-color mt-1">{timeAgo(n.createdAt)}</span>
                  </span>
                </button>
              ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
