import { baseApi } from '../../api/baseApi';
import { tagTypes } from '../../tagTypes';
import {
  IGetChatsResponse,
  IGetChatMessagesResponse,
  ICreateGroupResponse,
  ICreateGroupPayload,
  ISendMessageResponse,
  ISendMessagePayload,
} from '@/types';

export const messagesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getChats: builder.query<IGetChatsResponse, { searchTerm?: string; type?: string } | void>({
      query: (params) => ({
        url: '/admin/messages/chats',
        method: 'GET',
        params: params || undefined,
      }),
      providesTags: [tagTypes.messages],
    }),

    getChatMessages: builder.query<IGetChatMessagesResponse, string>({
      query: (chatId) => ({
        url: `/admin/messages/chats/${chatId}/messages`,
        method: 'GET',
      }),
      providesTags: [tagTypes.messages],
    }),

    sendMessage: builder.mutation<ISendMessageResponse, ISendMessagePayload>({
      query: ({ chatId, ...body }) => ({
        url: `/admin/messages/chats/${chatId}/messages`,
        method: 'POST',
        body,
      }),
      invalidatesTags: [tagTypes.messages],
    }),

    createGroup: builder.mutation<ICreateGroupResponse, ICreateGroupPayload>({
      query: (body) => ({
        url: '/admin/messages/groups',
        method: 'POST',
        body,
      }),
      invalidatesTags: [tagTypes.messages],
    }),

    deleteChat: builder.mutation<{ success: boolean; message: string }, string>({
      query: (chatId) => ({
        url: `/admin/messages/chats/${chatId}`,
        method: 'DELETE',
      }),
      invalidatesTags: [tagTypes.messages],
    }),

    deleteMessage: builder.mutation<{ success: boolean; message: string }, string>({
      query: (messageId) => ({
        url: `/admin/messages/messages/${messageId}`,
        method: 'DELETE',
      }),
      invalidatesTags: [tagTypes.messages],
    }),
  }),
});

export const {
  useGetChatsQuery,
  useGetChatMessagesQuery,
  useSendMessageMutation,
  useCreateGroupMutation,
  useDeleteChatMutation,
  useDeleteMessageMutation,
} = messagesApi;

export default messagesApi;

