export type TConversationKind = 'DIRECT' | 'GROUP' | 'CUSTOMER_SUPPORT' | 'AI_SUPPORT';
export type TConversationStatus = 'OPEN' | 'CLOSED';
export type TConversationSection = 'TECHNICIANS' | 'GROUPS' | 'CUSTOMER_CHATS';
export type THandledBy = 'AI' | 'HUMAN';
export type TMessageSource = 'HUMAN' | 'AI' | 'SYSTEM';

export interface IConversationParticipant {
  _id: string;
  name: string;
  role: string;
  avatarUrl?: string;
}

export interface IConversationLastMessage {
  text: string;
  at: string;
  senderId?: string;
}

/** `Conversation`, as returned by `GET /conversations` (section/title/lastMessage/unreadCount are computed, not stored). */
export interface IConversation {
  _id: string;
  kind: TConversationKind;
  name?: string;
  participants: IConversationParticipant[];
  status: TConversationStatus;
  handledBy: THandledBy;
  assignedStaffId?: string | null;
  lastMessageAt?: string | null;
  section: TConversationSection;
  title: string;
  lastMessage: IConversationLastMessage | null;
  unreadCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface IMessageSenderRef {
  _id: string;
  name: string;
  role: string;
  avatarUrl?: string;
}

/** `Message`. `senderId` is populated (`{_id,name,role,avatarUrl}`) only on `GET .../messages`; a
 * freshly created message (POST response, or the `message:new` socket payload) carries it as a
 * plain id string, or omits it entirely for `source: 'SYSTEM'`. */
export interface IMessage {
  _id: string;
  conversationId: string;
  senderId?: IMessageSenderRef | string | null;
  source: TMessageSource;
  text: string;
  attachments: string[];
  readBy: string[];
  createdAt: string;
  updatedAt: string;
}

export interface IGetConversationsParams {
  [key: string]: string | number | boolean | undefined;
  mine?: boolean;
  kind?: string;
}

export interface IGetConversationsResponse {
  success: true;
  data: IConversation[];
  meta: { unreadTotal: number };
}

export interface IGetMessagesParams {
  [key: string]: string | number | boolean | undefined;
  before?: string;
  limit?: number;
}

export interface IGetMessagesResponse {
  success: true;
  data: IMessage[];
  meta: { conversation: IConversation; hasMore: boolean };
}

export interface ICreateConversationBody {
  kind?: TConversationKind;
  name?: string;
  participants?: string[];
}

export interface ICreateConversationResponse {
  success: true;
  data: IConversation;
  created?: boolean;
}

export interface ISendMessageBody {
  text: string;
  attachments?: string[];
}

export interface ISendMessageResponse {
  success: true;
  data: IMessage;
  created: true;
}

export interface IUpdateConversationBody {
  name?: string;
  status?: TConversationStatus;
  addParticipants?: string[];
  removeParticipants?: string[];
}

export interface IUpdateConversationResponse {
  success: true;
  data: IConversation;
}

export interface IMarkConversationReadResponse {
  success: true;
  data: { marked: number };
}
