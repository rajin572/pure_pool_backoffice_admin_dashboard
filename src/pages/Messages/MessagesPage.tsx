import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Button } from '@/Components/ui/button';
import { ChevronDown, ChevronLeft, Pencil, Plus, UserPlus, X } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/Components/ui/dropdown-menu';
import { IConversation, IMessage, TConversationSection } from '@/types';
import CreateGroupModal from '@/Components/Messages/CreateGroupModal';
import NewDirectMessageModal from '@/Components/Messages/NewDirectMessageModal';
import { usePeopleOptions } from '@/Components/Messages/usePeople';
import { cn } from '@/lib/utils';
import { formatDateTime } from '@/utils/dateFormet';
import { resolveImageUrl } from '@/helpers/config/envConfig';
import useUserData from '@/hooks/useUserData';
import { useSocket } from '@/context/socket-context';
import SpinLoader from '@/Components/ui/CustomUi/SpinLoader';
import ConfirmModal from '@/Components/ui/CustomUi/Modal/ConfirmModal';
import {
  useGetConversationsQuery,
  useGetMessagesQuery,
  useLazyGetMessagesQuery,
  useSendMessageMutation,
  useMarkConversationReadMutation,
  useUpdateConversationMutation,
} from '@/redux/features/messages/messagesApi';
import tryCatchWrapper from '@/utils/tryCatchWrapper';

const SECTION_LABEL: Record<TConversationSection, string> = {
  TECHNICIANS: 'TECHNICIANS',
  GROUPS: 'GROUPS',
  CUSTOMER_CHATS: 'CUSTOMER CHATS',
};

function initialsOf(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]?.toUpperCase()).join('') || '?';
}

function senderIdOf(senderId: IMessage['senderId']): string | undefined {
  if (!senderId) return undefined;
  return typeof senderId === 'object' ? senderId._id : senderId;
}

const roleLabel = (role?: string) =>
  role ? role.charAt(0) + role.slice(1).toLowerCase().replace(/_/g, ' ') : '';

function senderNameOf(msg: IMessage, conversation?: IConversation, myId?: string): string {
  const id = senderIdOf(msg.senderId);
  if (id === myId) return 'You';
  const participant = conversation?.participants.find((p) => p._id === id);
  const name = (typeof msg.senderId === 'object' && msg.senderId ? msg.senderId.name : participant?.name) || 'Unknown';
  // "Din Islam Razin · Customer", so a chat between a customer and a technician reads clearly
  return participant?.role ? `${name} · ${roleLabel(participant.role)}` : name;
}

const isImageUrl = (url: string) => /\.(png|jpe?g|webp|gif|avif)(\?|#|$)/i.test(url) || url.includes('/image/upload/');
const isAutoPhotoText = (msg: IMessage) => msg.attachments?.length > 0 && msg.text.trim().toLowerCase() === 'photo';

export default function MessagesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const me = useUserData();
  const socketCtx = useSocket();
  const socket = socketCtx?.socket;

  const [activeConversationId, setActiveConversationId] = useState<string | null>(
    searchParams.get('conversationId'),
  );
  const [isMobileChatOpen, setIsMobileChatOpen] = useState(!!searchParams.get('conversationId'));
  const [inputText, setInputText] = useState('');
  const [isGroupModalOpen, setIsGroupModalOpen] = useState(false);
  const [isDirectModalOpen, setIsDirectModalOpen] = useState(false);
  const [olderMessages, setOlderMessages] = useState<IMessage[]>([]);
  const [hasMoreOlder, setHasMoreOlder] = useState(false);
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState('');
  const [addMemberSearch, setAddMemberSearch] = useState('');
  const [closeConfirmOpen, setCloseConfirmOpen] = useState(false);

  const { data: conversationsRes, isFetching: isFetchingConversations } = useGetConversationsQuery(
    undefined,
    { pollingInterval: 20000 },
  );
  const conversations = conversationsRes?.data ?? [];

  const { data: messagesRes, isFetching: isFetchingMessages } = useGetMessagesQuery(
    { params: { id: activeConversationId! }, query: { limit: 50 } },
    { skip: !activeConversationId, refetchOnMountOrArgChange: true },
  );
  const [fetchOlderMessages, { isFetching: isLoadingOlder }] = useLazyGetMessagesQuery();
  const [sendMessageMutation, { isLoading: isSending }] = useSendMessageMutation();
  const [markConversationRead] = useMarkConversationReadMutation();
  const [updateConversation] = useUpdateConversationMutation();
  const people = usePeopleOptions();

  // `meta.conversation` from the messages call is the raw record: it has no `title`, `section` or
  // `unreadCount`. Those come from the list row, so the list row wins and the raw record only fills gaps
  // (e.g. a chat just opened from a customer page before the list has reloaded).
  const listConversation = conversations.find((c) => c._id === activeConversationId);
  const activeConversation = listConversation
    ? { ...(messagesRes?.meta.conversation ?? {}), ...listConversation }
    : messagesRes?.meta.conversation || null;

  useEffect(() => {
    setOlderMessages([]);
    setHasMoreOlder(false);
    setEditingName(false);
    setAddMemberSearch('');
  }, [activeConversationId]);

  useEffect(() => {
    setHasMoreOlder(!!messagesRes?.meta.hasMore);
  }, [messagesRes]);

  // Join the active conversation's socket room so `message:new` reaches this client live.
  useEffect(() => {
    if (!socket || !activeConversationId) return;
    socket.emit('conversation:join', activeConversationId);
    return () => {
      socket.emit('conversation:leave', activeConversationId);
    };
  }, [socket, activeConversationId]);

  useEffect(() => {
    if (activeConversationId && (activeConversation?.unreadCount ?? 0) > 0) {
      markConversationRead({ params: { id: activeConversationId } });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeConversationId, messagesRes]);

  const newestFirst = [...(messagesRes?.data ?? []), ...olderMessages];
  const orderedMessages = [...newestFirst].reverse();

  const technicians = conversations.filter((c) => c.section === 'TECHNICIANS');
  const groups = conversations.filter((c) => c.section === 'GROUPS');
  const customerChats = conversations.filter((c) => c.section === 'CUSTOMER_CHATS');

  const handleSelectConversation = (id: string) => {
    setActiveConversationId(id);
    setIsMobileChatOpen(true);
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.set('conversationId', id);
      return next;
    });
  };

  const handleSendMessage = async () => {
    if (!inputText.trim() || !activeConversationId) return;
    const text = inputText.trim();
    setInputText('');
    await tryCatchWrapper(
      sendMessageMutation,
      { params: { id: activeConversationId }, body: { text } },
      { showToast: false },
    );
  };

  const handleLoadOlder = async () => {
    if (!activeConversationId || newestFirst.length === 0) return;
    const oldest = newestFirst[newestFirst.length - 1];
    const res = await fetchOlderMessages({ params: { id: activeConversationId }, query: { before: oldest.createdAt, limit: 50 } });
    if (res.data) {
      setOlderMessages((prev) => [...prev, ...res.data!.data]);
      setHasMoreOlder(res.data.meta.hasMore);
    }
  };

  const handleGroupCreated = (conversation: IConversation) => handleSelectConversation(conversation._id);
  const handleDirectStarted = (conversation: IConversation) => handleSelectConversation(conversation._id);

  const handleSaveGroupName = async () => {
    if (!activeConversationId || !nameDraft.trim()) return;
    await tryCatchWrapper(
      updateConversation,
      { params: { id: activeConversationId }, body: { name: nameDraft.trim() } },
      { toastLoadingMessage: 'Renaming group...', toastSuccessMessage: 'Group renamed' },
    );
    setEditingName(false);
  };

  // A closed chat takes no new messages (the backend answers 404 "Conversation unavailable").
  const handleToggleClosed = async () => {
    if (!activeConversationId || !activeConversation) return;
    const closing = activeConversation.status !== 'CLOSED';
    const res = await tryCatchWrapper(
      updateConversation,
      { params: { id: activeConversationId }, body: { status: closing ? 'CLOSED' : 'OPEN' } },
      closing
        ? { toastLoadingMessage: 'Closing group...', toastSuccessMessage: 'Group closed' }
        : { toastLoadingMessage: 'Reopening group...', toastSuccessMessage: 'Group reopened' },
    );
    if (res?.success) setCloseConfirmOpen(false);
  };

  const handleRemoveMember = async (userId: string) => {
    if (!activeConversationId) return;
    await tryCatchWrapper(
      updateConversation,
      { params: { id: activeConversationId }, body: { removeParticipants: [userId] } },
      { toastLoadingMessage: 'Removing member...', toastSuccessMessage: 'Member removed' },
    );
  };

  const handleAddMember = async (userId: string) => {
    if (!activeConversationId) return;
    setAddMemberSearch('');
    await tryCatchWrapper(
      updateConversation,
      { params: { id: activeConversationId }, body: { addParticipants: [userId] } },
      { toastLoadingMessage: 'Adding member...', toastSuccessMessage: 'Member added' },
    );
  };

  const addMemberOptions = useMemo(
    () =>
      people.filter(
        (p) =>
          !activeConversation?.participants.some((m) => m._id === p.id) &&
          p.name.toLowerCase().includes(addMemberSearch.toLowerCase()),
      ),
    [people, activeConversation, addMemberSearch],
  );

  const renderConversationItem = (item: IConversation) => {
    const isActive = item._id === activeConversationId;
    return (
      <button
        key={item._id}
        type="button"
        onClick={() => handleSelectConversation(item._id)}
        className={`w-full text-left p-2.5 rounded-xl transition-colors cursor-pointer flex items-center gap-3 ${isActive ? 'bg-[#F2F4F8]' : 'hover:bg-[#F9FAFB]'
          }`}
      >
        <div className="w-9 h-9 rounded-full bg-[#EAEAEA] text-[#4B5563] text-xs font-semibold flex items-center justify-center shrink-0">
          {initialsOf(item.title)}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-[#1A1A1E] truncate">{item.title}</p>
            {item.lastMessage && (
              <span className="text-[11px] text-[#8C8E96] shrink-0 ml-1">{formatDateTime(item.lastMessage.at)}</span>
            )}
          </div>
          <div className="flex items-center justify-between mt-0.5">
            <p className="text-xs text-[#6B6D75] truncate">{item.lastMessage?.text || 'No messages yet'}</p>
            {item.unreadCount > 0 && (
              <span className="bg-[#1668D6] text-white text-[10px] font-bold rounded-full size-4.5 flex items-center justify-center shrink-0 ml-1">
                {item.unreadCount}
              </span>
            )}
          </div>
        </div>
      </button>
    );
  };

  const otherParticipant = activeConversation?.participants.find((p) => p._id !== me?.userId) || null;
  // The office can open chats it is not part of (customer <-> technician); then every bubble needs its sender.
  const iAmParticipant = !!activeConversation?.participants.some((p) => p._id === me?.userId);
  const showEverySender = !!activeConversation && (!iAmParticipant || activeConversation.participants.length > 2);

  return (
    <>
      <div className="flex h-[calc(100vh-56px)] bg-white overflow-hidden border-t border-[#E8E8E4]">
        <aside
          className={cn(
            'w-full md:w-84 shrink-0 border-r border-[#E8E8E4] flex-col bg-white',
            isMobileChatOpen ? 'hidden md:flex' : 'flex',
          )}
        >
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
                <DropdownMenuItem onClick={() => setIsGroupModalOpen(true)} className="cursor-pointer text-xs font-medium py-2">
                  Create a group
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setIsDirectModalOpen(true)} className="cursor-pointer text-xs font-medium py-2">
                  New Direct Message
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-transparent">
            {isFetchingConversations && conversations.length === 0 ? (
              <div className="py-16 flex justify-center">
                <SpinLoader />
              </div>
            ) : (
              ([
                ['TECHNICIANS', technicians],
                ['GROUPS', groups],
                ['CUSTOMER_CHATS', customerChats],
              ] as [TConversationSection, IConversation[]][]).map(([section, items]) => (
                <div className="py-2" key={section}>
                  <p className="text-[11px] font-semibold text-[#8C8E96] tracking-wider px-4 py-1.5 uppercase">
                    {SECTION_LABEL[section]}
                  </p>
                  <div className="space-y-0.5 px-2">
                    {items.length === 0 ? (
                      <p className="px-2.5 py-2 text-xs text-[#9A9CA3]">None yet.</p>
                    ) : (
                      items.map(renderConversationItem)
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </aside>

        <main className={cn('flex-1 flex-col h-full bg-[#FAFBFD] relative min-w-0', isMobileChatOpen ? 'flex' : 'hidden md:flex')}>
          {!activeConversation ? (
            <div className="flex-1 flex items-center justify-center text-sm text-[#9A9CA3]">
              Select a conversation to start messaging.
            </div>
          ) : (
            <>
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
                    <h2 className="text-sm font-bold text-[#1A1A1E]">{activeConversation.title}</h2>
                    <p className="text-xs text-[#6B6D75] mt-0.5">
                      {activeConversation.kind === 'GROUP'
                        ? `Group · ${activeConversation.participants.length} members`
                        : activeConversation.kind === 'AI_SUPPORT'
                          ? activeConversation.handledBy === 'AI' ? 'Handled by AI assistant' : 'Handed over to the office'
                          : activeConversation.kind === 'CUSTOMER_SUPPORT'
                            ? 'Customer support'
                            : !iAmParticipant
                              ? `${activeConversation.participants.map((p) => `${p.name} (${roleLabel(p.role)})`).join(' and ')} · you are viewing`
                              : roleLabel(otherParticipant?.role)}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {isFetchingMessages && orderedMessages.length === 0 ? (
                  <div className="flex justify-center py-10">
                    <SpinLoader />
                  </div>
                ) : (
                  <>
                    {hasMoreOlder && (
                      <div className="flex justify-center">
                        <button
                          type="button"
                          onClick={handleLoadOlder}
                          disabled={isLoadingOlder}
                          className="text-xs font-medium text-[#1668D6] hover:underline cursor-pointer disabled:opacity-50"
                        >
                          {isLoadingOlder ? 'Loading...' : 'Load older messages'}
                        </button>
                      </div>
                    )}

                    {orderedMessages.map((msg) => {
                      if (msg.source === 'SYSTEM') {
                        return (
                          <div key={msg._id} className="flex justify-center">
                            <div className="max-w-md text-center text-xs text-[#9A9CA3] bg-[#F4F4F2] rounded-full px-4 py-1.5">
                              {msg.text}
                            </div>
                          </div>
                        );
                      }

                      const isOutgoing = senderIdOf(msg.senderId) === me?.userId;
                      return (
                        <div key={msg._id} className={cn('flex flex-col', isOutgoing ? 'items-end' : 'items-start')}>
                          <div
                            className={cn(
                              'max-w-md rounded-2xl p-4 shadow-2xs',
                              isOutgoing ? 'bg-[#1668D6] text-white' : 'bg-white border border-[#E8E8E4]',
                            )}
                          >
                            {!isOutgoing && (activeConversation.kind === 'GROUP' || msg.source === 'AI' || showEverySender) && (
                              <p className="text-xs text-[#6B6D75] font-medium mb-1">
                                {msg.source === 'AI' ? 'App assistant' : senderNameOf(msg, activeConversation, me?.userId)}
                              </p>
                            )}
                            {msg.attachments?.length > 0 && (
                              <div className={cn('grid gap-2', msg.attachments.length > 1 ? 'grid-cols-2' : 'grid-cols-1', msg.text && !isAutoPhotoText(msg) && 'mb-2')}>
                                {msg.attachments.map((url, i) =>
                                  isImageUrl(url) ? (
                                    <a key={i} href={resolveImageUrl(url)} target="_blank" rel="noreferrer">
                                      <img src={resolveImageUrl(url)} alt="Attachment" className="max-h-64 w-full object-cover rounded-xl border border-black/10" />
                                    </a>
                                  ) : (
                                    <a key={i} href={resolveImageUrl(url)} target="_blank" rel="noreferrer" className={cn('text-sm underline break-all', isOutgoing ? 'text-white' : 'text-[#1668D6]')}>
                                      Open attachment
                                    </a>
                                  ),
                                )}
                              </div>
                            )}
                            {/* the apps send the word "Photo" as the text of an image-only message; the image itself is enough */}
                            {!isAutoPhotoText(msg) && (
                              <p className={cn('text-sm leading-relaxed', isOutgoing ? 'text-white' : 'text-[#1A1A1E]')}>{msg.text}</p>
                            )}
                            <span className={cn('text-[11px] mt-2 block text-left', isOutgoing ? 'text-white/80' : 'text-[#9A9CA3]')}>
                              {formatDateTime(msg.createdAt)}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </>
                )}
              </div>

              <div className="p-4 border-t border-[#E8E8E4] bg-white flex items-center gap-3 shrink-0">
                <input
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSendMessage();
                  }}
                  disabled={activeConversation.status === 'CLOSED'}
                  placeholder={activeConversation.status === 'CLOSED' ? 'This conversation is closed' : 'Type a message...'}
                  className="flex-1 bg-[#F5F5F5] border-0 rounded-xl px-4 py-3 text-sm text-[#1A1A1E] placeholder:text-[#9A9CA3] outline-none focus:ring-1 focus:ring-[#1668D6] disabled:opacity-60"
                />
                <Button
                  type="button"
                  onClick={handleSendMessage}
                  disabled={isSending || !inputText.trim() || activeConversation.status === 'CLOSED'}
                  className="bg-[#1668D6] hover:bg-[#1255B0] text-white rounded-xl px-6 py-3 text-sm font-medium cursor-pointer shadow-none"
                >
                  Send
                </Button>
              </div>
            </>
          )}
        </main>

        {activeConversation?.kind === 'GROUP' && (
          <aside className="w-64 shrink-0 border-l border-[#E8E8E4] bg-white p-5 space-y-4 hidden lg:block overflow-y-auto">
            <div className="flex items-center justify-between gap-2">
              {editingName ? (
                <div className="flex items-center gap-1.5 flex-1">
                  <input
                    value={nameDraft}
                    onChange={(e) => setNameDraft(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSaveGroupName()}
                    autoFocus
                    className="flex-1 text-sm border border-[#E8E8E4] rounded-lg px-2 py-1 outline-none focus:border-[#1668D6]"
                  />
                  <button type="button" onClick={handleSaveGroupName} className="text-xs text-[#1668D6] font-medium cursor-pointer">
                    Save
                  </button>
                </div>
              ) : (
                <>
                  <h3 className="text-sm font-bold text-[#1A1A1E] truncate">{activeConversation.title}</h3>
                  <button
                    type="button"
                    onClick={() => {
                      setNameDraft(activeConversation.name || activeConversation.title);
                      setEditingName(true);
                    }}
                    className="text-[#9A9CA3] hover:text-[#1A1A1E] cursor-pointer shrink-0"
                    title="Rename group"
                  >
                    <Pencil className="size-3.5" />
                  </button>
                </>
              )}
            </div>

            <div className="space-y-3 pt-2">
              {activeConversation.participants.map((member) => (
                <div key={member._id} className="flex items-center gap-3 group">
                  <div className="w-8 h-8 rounded-full bg-[#EAEAEA] text-[#4B5563] text-xs font-semibold flex items-center justify-center shrink-0">
                    {initialsOf(member.name)}
                  </div>
                  <span className="text-sm text-[#1A1A1E] font-medium truncate flex-1">{member.name}</span>
                  {member._id !== me?.userId && (
                    <button
                      type="button"
                      onClick={() => handleRemoveMember(member._id)}
                      className="text-[#9A9CA3] hover:text-[#D6493C] cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity"
                      title={`Remove ${member.name}`}
                    >
                      <X className="size-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-[#E8E8E4] space-y-2">
              <div className="relative">
                <input
                  value={addMemberSearch}
                  onChange={(e) => setAddMemberSearch(e.target.value)}
                  placeholder="Add a member..."
                  className="w-full text-xs border border-[#E8E8E4] rounded-lg px-2.5 py-1.5 outline-none focus:border-[#1668D6]"
                />
              </div>
              {addMemberSearch && (
                <div className="max-h-32 overflow-y-auto space-y-0.5">
                  {addMemberOptions.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => handleAddMember(p.id)}
                      className="w-full text-left px-2 py-1.5 text-xs text-[#1A1A1E] hover:bg-[#F6F7F9] rounded-lg cursor-pointer flex items-center gap-1.5"
                    >
                      <UserPlus className="size-3 text-[#9A9CA3]" />
                      {p.name}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-[#E8E8E4]">
              <button
                type="button"
                onClick={() => (activeConversation.status === 'CLOSED' ? handleToggleClosed() : setCloseConfirmOpen(true))}
                className={cn(
                  'w-full text-xs font-medium rounded-lg px-3 py-2 border cursor-pointer transition-colors',
                  activeConversation.status === 'CLOSED'
                    ? 'border-[#E8E8E4] text-[#1668D6] hover:bg-[#F3F8FF]'
                    : 'border-[#F2D6D6] text-[#D6493C] hover:bg-[#FDEDED]/60',
                )}
              >
                {activeConversation.status === 'CLOSED' ? 'Reopen group' : 'Close group'}
              </button>
            </div>
          </aside>
        )}

        <ConfirmModal<IConversation>
          open={closeConfirmOpen}
          onCancel={() => setCloseConfirmOpen(false)}
          currentRecord={(activeConversation as IConversation) ?? null}
          onConfirm={() => handleToggleClosed()}
          title="Close this group?"
          description="Nobody can send new messages in a closed group. You can reopen it later."
          confirmText="Close group"
          cancelText="Cancel"
          variant="danger"
        />

        {activeConversation && ['CUSTOMER_SUPPORT', 'AI_SUPPORT'].includes(activeConversation.kind) && otherParticipant && (
          <aside className="w-64 shrink-0 border-l border-[#E8E8E4] bg-white p-5 space-y-5 hidden lg:block overflow-y-auto">
            <h3 className="text-sm font-bold text-[#1A1A1E]">{otherParticipant.name}</h3>
            <div className="space-y-1">
              <p className="text-[11px] font-semibold text-[#8C8E96] uppercase tracking-wider">ROLE</p>
              <p className="text-xs text-[#1A1A1E]">{otherParticipant.role}</p>
            </div>
            {activeConversation.kind === 'AI_SUPPORT' && (
              <div className="space-y-1">
                <p className="text-[11px] font-semibold text-[#8C8E96] uppercase tracking-wider">HANDLED BY</p>
                <p className="text-xs text-[#1A1A1E]">{activeConversation.handledBy === 'AI' ? 'AI assistant' : 'Office'}</p>
              </div>
            )}
            {otherParticipant.role === 'CUSTOMER' && (
              <a
                href={`/admin/customers/${otherParticipant._id}`}
                className="inline-flex items-center text-xs font-medium text-[#1668D6] hover:underline"
              >
                View customer →
              </a>
            )}
          </aside>
        )}
      </div>

      <CreateGroupModal open={isGroupModalOpen} onClose={() => setIsGroupModalOpen(false)} onGroupCreated={handleGroupCreated} />
      <NewDirectMessageModal open={isDirectModalOpen} onClose={() => setIsDirectModalOpen(false)} onConversationStarted={handleDirectStarted} />
    </>
  );
}
