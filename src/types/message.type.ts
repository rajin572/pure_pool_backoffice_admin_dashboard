export type ChatType = 'technician' | 'group' | 'customer';

export interface IMessageMember {
  id: string;
  name: string;
  initials: string;
  role: string;
  avatar?: string;
}

export interface IChatMessage {
  id: string;
  chatId: string;
  senderId: string;
  senderName: string;
  senderRole?: string;
  text: string;
  time: string;
  timestamp?: string;
  isOutgoing: boolean;
}

export interface ICustomerContextInfo {
  poolName: string;
  poolDimensions: string;
  poolType: string;
  contractPlan: string;
  contractStatus: string;
  paymentStatus: string;
}

export interface IChatConversation {
  id: string;
  name: string;
  type: ChatType;
  initials: string;
  subtitle: string;
  lastMessage: string;
  lastMessageTime: string;
  unreadCount: number;
  members?: IMessageMember[];
  customerInfo?: ICustomerContextInfo;
  bannerNotice?: string;
}

export interface ICreateGroupPayload {
  groupName: string;
  memberIds: string[];
}

export interface ISendMessagePayload {
  chatId: string;
  text: string;
}

export interface IGetChatsResponse {
  success: boolean;
  statusCode: number;
  message: string;
  data: IChatConversation[];
}

export interface IGetChatMessagesResponse {
  success: boolean;
  statusCode: number;
  message: string;
  data: {
    chat: IChatConversation;
    messages: IChatMessage[];
  };
}

export interface ICreateGroupResponse {
  success: boolean;
  statusCode: number;
  message: string;
  data: IChatConversation;
}

export interface ISendMessageResponse {
  success: boolean;
  statusCode: number;
  message: string;
  data: IChatMessage;
}

