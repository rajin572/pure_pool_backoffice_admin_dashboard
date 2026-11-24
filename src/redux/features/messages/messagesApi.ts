import { baseApi } from '../../api/baseApi';
import { tagTypes } from '../../tagTypes';
import {
  IGetConversationsResponse,
  IGetConversationsParams,
  IGetMessagesResponse,
  IGetMessagesParams,
  ICreateConversationBody,
  ICreateConversationResponse,
  ISendMessageBody,
  ISendMessageResponse,
  IUpdateConversationBody,
  IUpdateConversationResponse,
  IMarkConversationReadResponse,
} from '@/types';

export const messagesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getConversations: builder.query<IGetConversationsResponse, IGetConversationsParams | void>({
      query: (params) => ({ url: '/conversations', method: 'GET', params: params || undefined }),
      providesTags: [tagTypes.messages],
    }),

    getMessages: builder.query<IGetMessagesResponse, { params: { id: string }; query?: IGetMessagesParams }>({
      query: (req) => ({ url: `/conversations/${req.params.id}/messages`, method: 'GET', params: req.query || undefined }),
      providesTags: [tagTypes.messages],
    }),

    createConversation: builder.mutation<ICreateConversationResponse, { body: ICreateConversationBody }>({
      query: (req) => ({ url: '/conversations', method: 'POST', body: req.body }),
      invalidatesTags: [tagTypes.messages],
    }),

    sendMessage: builder.mutation<ISendMessageResponse, { params: { id: string }; body: ISendMessageBody }>({
      query: (req) => ({ url: `/conversations/${req.params.id}/messages`, method: 'POST', body: req.body }),
      invalidatesTags: [tagTypes.messages],
    }),

    updateConversation: builder.mutation<IUpdateConversationResponse, { params: { id: string }; body: IUpdateConversationBody }>({
      query: (req) => ({ url: `/conversations/${req.params.id}`, method: 'PATCH', body: req.body }),
      invalidatesTags: [tagTypes.messages],
    }),

    markConversationRead: builder.mutation<IMarkConversationReadResponse, { params: { id: string } }>({
      query: (req) => ({ url: `/conversations/${req.params.id}/read`, method: 'POST' }),
      invalidatesTags: [tagTypes.messages],
    }),
  }),
});

export const {
  useGetConversationsQuery,
  useGetMessagesQuery,
  useLazyGetMessagesQuery,
  useCreateConversationMutation,
  useSendMessageMutation,
  useUpdateConversationMutation,
  useMarkConversationReadMutation,
} = messagesApi;

export default messagesApi;
