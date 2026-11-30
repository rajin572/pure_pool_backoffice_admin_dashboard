import { IApiResponse, IApiListResponse, IListMeta } from './api.type';

/** `GET /notifications` row (`Notification` model). `notifyOffice` in the backend creates one per office user. */
export interface INotification {
  _id: string;
  userId: string;
  kind: string;
  title: string;
  body?: string;
  /** What the notification is about, e.g. Quote, Signup, Lead, Incident (see `notifyOffice` calls). */
  resourceType?: string;
  resourceId?: string;
  readAt?: string | null;
  createdAt: string;
}

export interface IGetNotificationsParams {
  page?: number;
  limit?: number;
  unread?: boolean;
}

/** `meta.unread` is the unread total over the whole list, not just this page. */
export type IGetNotificationsResponse = Omit<IApiListResponse<INotification>, 'meta'> & {
  meta: IListMeta & { unread?: number };
};

export type IUnreadCountResponse = IApiResponse<{ unread: number }>;
export type IReadAllNotificationsResponse = IApiResponse<{ marked: number }>;
export type IReadNotificationResponse = IApiResponse<INotification>;
