import { useState } from 'react';
import EmergencyBanner from '@/Components/ui/CustomUi/EmergencyBanner';
import { Button } from '@/Components/ui/button';
import { ChevronDown, ChevronLeft, Plus } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/Components/ui/dropdown-menu';
import { IChatConversation, IChatMessage } from '@/types';
import {
  INITIAL_CONVERSATIONS,
  INITIAL_MESSAGES,
} from '@/Components/Messages/data';
import CreateGroupModal from '@/Components/Messages/CreateGroupModal';
import { cn } from '@/lib/utils';

// TODO: wire to useGetChatsQuery and useSendMessageMutation once endpoints exist.
/*
import {
  useGetChatsQuery,
  useGetChatMessagesQuery,
  useSendMessageMutation,
} from '@/redux/features/messages/messagesApi';
import tryCatchWrapper from '@/utils/tryCatchWrapper';
*/

export default function MessagesPage() {
  const [conversations, setConversations] =
    useState<IChatConversation[]>(INITIAL_CONVERSATIONS);
  const [activeChatId, setActiveChatId] = useState<string>('c-nzt');
  const [isMobileChatOpen, setIsMobileChatOpen] = useState(false);
  const [messagesMap, setMessagesMap] =
    useState<Record<string, IChatMessage[]>>(INITIAL_MESSAGES);
  const [inputText, setInputText] = useState('');
  const [isGroupModalOpen, setIsGroupModalOpen] = useState(false);

  // TODO: wire to useGetChatsQuery once endpoint exists.
  /*
  const { data: chatsData } = useGetChatsQuery();
  const { data: messagesData } = useGetChatMessagesQuery(activeChatId, { skip: !activeChatId });
  const [sendMessageMutation] = useSendMessageMutation();
  */

  const activeChat =
    conversations.find((c) => c.id === activeChatId) || conversations[0];
  const activeMessages = messagesMap[activeChatId] || [];

  const technicians = conversations.filter((c) => c.type === 'technician');
  const groups = conversations.filter((c) => c.type === 'group');
  const customerChats = conversations.filter((c) => c.type === 'customer');

  const handleSendMessage = () => {
    if (!inputText.trim() || !activeChatId) return;

    const newMsg: IChatMessage = {
      id: `msg-${Date.now()}`,
      chatId: activeChatId,
      senderId: 'admin',
      senderName: 'Laura García',
      text: inputText.trim(),
      time: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      }),
      isOutgoing: true,
    };

    setMessagesMap((prev) => ({
      ...prev,
      [activeChatId]: [...(prev[activeChatId] || []), newMsg],
    }));

    // Update conversation last message preview
    setConversations((prev) =>
      prev.map((c) =>
        c.id === activeChatId
          ? {
            ...c,
            lastMessage: inputText.trim(),
            lastMessageTime: newMsg.time,
          }
          : c
      )
    );

    setInputText('');
  };

  const handleGroupCreated = (newGroup: IChatConversation) => {
    setConversations((prev) => [newGroup, ...prev]);
    setActiveChatId(newGroup.id);
    setIsMobileChatOpen(true);
    setMessagesMap((prev) => ({
      ...prev,
      [newGroup.id]: [
        {
          id: `msg-${Date.now()}`,
          chatId: newGroup.id,
          senderId: 'admin',
          senderName: 'Laura García',
          text: `Group ${newGroup.name} created.`,
          time: new Date().toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
            hour12: false,
          }),
          isOutgoing: true,
        },
      ],
    }));
  };

  return (
    <>
      {/* Top Emergency Banner */}
      <EmergencyBanner viewHref="/admin/emergency/1" />

      <div className="flex h-[calc(100vh-108px)] bg-white overflow-hidden border-t border-[#E8E8E4]">
        {/* Left Sidebar: Conversations list */}
        <aside
          className={cn(
            'w-full md:w-84 shrink-0 border-r border-[#E8E8E4] flex-col bg-white',
            isMobileChatOpen ? 'hidden md:flex' : 'flex'
          )}
        >
          {/* Messages Header & + New message button */}
          <div className="p-4 border-b border-[#E8E8E4] flex items-center justify-between">
            <h1 className="text-lg font-bold text-[#1A1A1E]">Messages</h1>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  className="bg-[#EEF4FD] text-[#1668D6] hover:bg-[#E0ECFD] text-xs font-semibold rounded-xl flex items-center gap-1 h-8 px-3 cursor-pointer shadow-none"
                >
                  <Plus className="size-3.5" />
                  <span>New message</span>
                  <ChevronDown className="size-3" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-44 rounded-xl">
                <DropdownMenuItem
                  onClick={() => setIsGroupModalOpen(true)}
                  className="cursor-pointer text-xs font-medium py-2"
                >
                  Create a group
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => {
                    setActiveChatId('c-cm');
                    setIsMobileChatOpen(true);
                  }}
                  className="cursor-pointer text-xs font-medium py-2"
                >
                  New Direct Message
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {/* Conversation List Groups */}
          <div className="flex-1 overflow-y-auto divide-y divide-transparent">
            {/* TECHNICIANS */}
            <div className="py-2">
              <p className="text-[11px] font-semibold text-[#8C8E96] tracking-wider px-4 py-1.5 uppercase">
                TECHNICIANS
              </p>
              <div className="space-y-0.5 px-2">
                {technicians.map((item) => {
                  const isActive = item.id === activeChatId;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setActiveChatId(item.id);
                        setIsMobileChatOpen(true);
                      }}
                      className={`w-full text-left p-2.5 rounded-xl transition-colors cursor-pointer flex items-center gap-3 ${isActive
                        ? 'bg-[#F2F4F8]'
                        : 'hover:bg-[#F9FAFB]'
                        }`}
                    >
                      <div className="w-9 h-9 rounded-full bg-[#EAEAEA] text-[#4B5563] text-xs font-semibold flex items-center justify-center shrink-0">
                        {item.initials}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <p className="text-xs font-semibold text-[#1A1A1E] truncate">
                            {item.name}
                          </p>
                          <span className="text-[11px] text-[#8C8E96] shrink-0 ml-1">
                            {item.lastMessageTime}
                          </span>
                        </div>
                        <div className="flex items-center justify-between mt-0.5">
                          <p className="text-xs text-[#6B6D75] truncate">
                            {item.lastMessage}
                          </p>
                          {item.unreadCount > 0 && (
                            <span className="bg-[#1668D6] text-white text-[10px] font-bold rounded-full size-4.5 flex items-center justify-center shrink-0 ml-1">
                              {item.unreadCount}
                            </span>
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* GROUPS */}
            <div className="py-2">
              <p className="text-[11px] font-semibold text-[#8C8E96] tracking-wider px-4 py-1.5 uppercase">
                GROUPS
              </p>
              <div className="space-y-0.5 px-2">
                {groups.map((item) => {
                  const isActive = item.id === activeChatId;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setActiveChatId(item.id);
                        setIsMobileChatOpen(true);
                      }}
                      className={`w-full text-left p-2.5 rounded-xl transition-colors cursor-pointer flex items-center gap-3 ${isActive
                        ? 'bg-[#F2F4F8]'
                        : 'hover:bg-[#F9FAFB]'
                        }`}
                    >
                      <div className="w-9 h-9 rounded-full bg-[#EAEAEA] text-[#4B5563] text-xs font-semibold flex items-center justify-center shrink-0">
                        {item.initials}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <p className="text-xs font-semibold text-[#1A1A1E] truncate">
                            {item.name}
                          </p>
                          <span className="text-[11px] text-[#8C8E96] shrink-0 ml-1">
                            {item.lastMessageTime}
                          </span>
                        </div>
                        <div className="flex items-center justify-between mt-0.5">
                          <p className="text-xs text-[#6B6D75] truncate">
                            {item.lastMessage}
                          </p>
                          {item.unreadCount > 0 && (
                            <span className="bg-[#1668D6] text-white text-[10px] font-bold rounded-full size-4.5 flex items-center justify-center shrink-0 ml-1">
                              {item.unreadCount}
                            </span>
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* CUSTOMER CHATS */}
            <div className="py-2">
              <p className="text-[11px] font-semibold text-[#8C8E96] tracking-wider px-4 py-1.5 uppercase">
                CUSTOMER CHATS
              </p>
              <div className="space-y-0.5 px-2">
                {customerChats.map((item) => {
                  const isActive = item.id === activeChatId;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setActiveChatId(item.id);
                        setIsMobileChatOpen(true);
                      }}
                      className={`w-full text-left p-2.5 rounded-xl transition-colors cursor-pointer flex items-center gap-3 ${isActive
                        ? 'bg-[#F2F4F8]'
                        : 'hover:bg-[#F9FAFB]'
                        }`}
                    >
                      <div className="w-9 h-9 rounded-full bg-[#EAEAEA] text-[#4B5563] text-xs font-semibold flex items-center justify-center shrink-0">
                        {item.initials}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <p className="text-xs font-semibold text-[#1A1A1E] truncate">
                            {item.name}
                          </p>
                          <span className="text-[11px] text-[#8C8E96] shrink-0 ml-1">
                            {item.lastMessageTime}
                          </span>
                        </div>
                        <div className="flex items-center justify-between mt-0.5">
                          <p className="text-xs text-[#6B6D75] truncate">
                            {item.lastMessage}
                          </p>
                          {item.unreadCount > 0 && (
                            <span className="bg-[#1668D6] text-white text-[10px] font-bold rounded-full size-4.5 flex items-center justify-center shrink-0 ml-1">
                              {item.unreadCount}
                            </span>
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </aside>

        {/* Center Panel: Active Chat Room */}
        <main
          className={cn(
            'flex-1 flex-col h-full bg-[#FAFBFD] relative min-w-0',
            isMobileChatOpen ? 'flex' : 'hidden md:flex'
          )}
        >
          {/* Chat Header */}
          <div className="px-4 sm:px-6 py-3.5 border-b border-[#E8E8E4] bg-white flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsMobileChatOpen(false)}
                className="md:hidden p-1.5 -ml-2 rounded-lg text-[#6B6D75] hover:bg-gray-100 hover:text-[#1A1A1E] cursor-pointer"
                title="Back to conversations"
              >
                <ChevronLeft className="size-5" />
              </button>
              <div>
                <h2 className="text-sm font-bold text-[#1A1A1E]">
                  {activeChat?.name}
                </h2>
                <p className="text-xs text-[#6B6D75] mt-0.5">
                  {activeChat?.subtitle}
                </p>
              </div>
            </div>
          </div>

          {/* Optional Banner Notice (for customer inquiries like Miramar Hotel) */}
          {activeChat?.bannerNotice && (
            <div className="mx-6 mt-4 p-3.5 bg-[#FEF6EE] border border-[#F9DBAF] rounded-xl text-xs text-[#B54708]">
              {activeChat.bannerNotice}
            </div>
          )}

          {/* Messages Thread */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {activeMessages.map((msg) => {
              if (msg.isOutgoing) {
                return (
                  <div key={msg.id} className="flex flex-col items-end">
                    <div className="max-w-md bg-[#1668D6] text-white rounded-2xl p-4 shadow-2xs">
                      <p className="text-sm leading-relaxed">{msg.text}</p>
                      <span className="text-[11px] text-white/80 mt-2 block text-left">
                        {msg.time}
                      </span>
                    </div>
                  </div>
                );
              }

              return (
                <div key={msg.id} className="flex flex-col items-start">
                  <div className="max-w-md bg-white border border-[#E8E8E4] rounded-2xl p-4 shadow-2xs">
                    {/* Display sender name for group chats or App assistant */}
                    {(activeChat.type === 'group' || msg.senderName === 'App assistant') && (
                      <p className="text-xs text-[#6B6D75] font-medium mb-1">
                        {msg.senderName}
                      </p>
                    )}
                    <p className="text-sm text-[#1A1A1E] leading-relaxed">
                      {msg.text}
                    </p>
                    <span className="text-[11px] text-[#9A9CA3] mt-2 block text-left">
                      {msg.time}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Message Input Footer */}
          <div className="p-4 border-t border-[#E8E8E4] bg-white flex items-center gap-3 shrink-0">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSendMessage();
              }}
              placeholder="Type a message..."
              className="flex-1 bg-[#F5F5F5] border-0 rounded-xl px-4 py-3 text-sm text-[#1A1A1E] placeholder:text-[#9A9CA3] outline-none focus:ring-1 focus:ring-[#1668D6]"
            />
            <Button
              type="button"
              onClick={handleSendMessage}
              className="bg-[#1668D6] hover:bg-[#1255B0] text-white rounded-xl px-6 py-3 text-sm font-medium cursor-pointer shadow-none"
            >
              Send
            </Button>
          </div>
        </main>

        {/* Right Panel: Context Panel for Group or Customer info */}
        {activeChat?.type === 'group' && activeChat.members && (
          <aside className="w-64 shrink-0 border-l border-[#E8E8E4] bg-white p-5 space-y-4 hidden lg:block overflow-y-auto">
            <h3 className="text-sm font-bold text-[#1A1A1E]">
              {activeChat.members.length} members
            </h3>
            <div className="space-y-3 pt-2">
              {activeChat.members.map((member) => (
                <div key={member.id} className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#EAEAEA] text-[#4B5563] text-xs font-semibold flex items-center justify-center shrink-0">
                    {member.initials}
                  </div>
                  <span className="text-sm text-[#1A1A1E] font-medium truncate">
                    {member.name}
                  </span>
                </div>
              ))}
            </div>
          </aside>
        )}

        {activeChat?.type === 'customer' && activeChat.customerInfo && (
          <aside className="w-64 shrink-0 border-l border-[#E8E8E4] bg-white p-5 space-y-6 hidden lg:block overflow-y-auto">
            <h3 className="text-sm font-bold text-[#1A1A1E]">
              {activeChat.name}
            </h3>

            <div className="space-y-1">
              <p className="text-[11px] font-semibold text-[#8C8E96] uppercase tracking-wider">
                POOLS
              </p>
              <p className="text-xs text-[#1A1A1E]">
                {activeChat.customerInfo.poolName} · {activeChat.customerInfo.poolDimensions} · {activeChat.customerInfo.poolType}
              </p>
            </div>

            <div className="space-y-1">
              <p className="text-[11px] font-semibold text-[#8C8E96] uppercase tracking-wider">
                CONTRACT
              </p>
              <p className="text-xs text-[#1A1A1E]">
                {activeChat.customerInfo.contractPlan} · {activeChat.customerInfo.contractStatus}
              </p>
            </div>

            <div className="space-y-1">
              <p className="text-[11px] font-semibold text-[#8C8E96] uppercase tracking-wider">
                PAYMENT
              </p>
              <p className="text-xs text-[#027A48] font-medium">
                {activeChat.customerInfo.paymentStatus}
              </p>
            </div>
          </aside>
        )}
      </div>

      {/* Create Group Modal */}
      <CreateGroupModal
        open={isGroupModalOpen}
        onClose={() => setIsGroupModalOpen(false)}
        onGroupCreated={handleGroupCreated}
      />
    </>
  );
}
