import { baseApi } from '../../api/baseApi';
import { tagTypes } from '../../tagTypes';
import {
  IGetNotificationsParams,
  IGetNotificationsResponse,
  IReadAllNotificationsResponse,
  IReadNotificationResponse,
  IUnreadCountResponse,
} from '@/types';

/** The signed-in office user's own notifications (same endpoints the website bell uses). */
export const notificationsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getNotifications: builder.query<IGetNotificationsResponse, IGetNotificationsParams | void>({
      query: (params) => ({ url: '/notifications', method: 'GET', params: params || undefined }),
      providesTags: [tagTypes.notifications],
    }),
    getUnreadNotificationCount: builder.query<IUnreadCountResponse, void>({
      query: () => ({ url: '/notifications/unread-count', method: 'GET' }),
      providesTags: [tagTypes.notifications],
    }),
    readNotification: builder.mutation<IReadNotificationResponse, { params: { id: string } }>({
      query: (req) => ({ url: `/notifications/${req.params.id}/read`, method: 'PATCH', body: {} }),
      invalidatesTags: [tagTypes.notifications],
    }),
    readAllNotifications: builder.mutation<IReadAllNotificationsResponse, void>({
      query: () => ({ url: '/notifications/read-all', method: 'POST' }),
      invalidatesTags: [tagTypes.notifications],
    }),
  }),
});

export const {
  useGetNotificationsQuery,
  useGetUnreadNotificationCountQuery,
  useReadNotificationMutation,
  useReadAllNotificationsMutation,
} = notificationsApi;

export default notificationsApi;
