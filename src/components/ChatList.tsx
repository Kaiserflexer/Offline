import type { CharacterId, ChatMessage } from '../engine/types';

const TITLES: Record<CharacterId, string> = {
  sofia: 'Sofia',
  kirill: 'Kirill',
  marina: 'Marina',
  unknown: 'Unknown Number',
};

type Props = {
  chatIds: CharacterId[];
  messages: ChatMessage[];
  selected: CharacterId;
  typingChatIds: CharacterId[];
  onSelect: (chatId: CharacterId) => void;
};

function formatTime(timestamp: number | undefined): string {
  if (!timestamp) return '';
  return new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function getUnreadCount(chatId: CharacterId, messages: ChatMessage[], selected: CharacterId): number {
  if (chatId === selected) return 0;
  const ownLatest = [...messages]
    .reverse()
    .find((msg) => msg.chatId === chatId && msg.author === 'you')?.timestamp;

  return messages.filter((msg) => msg.chatId === chatId && msg.author === 'them' && (ownLatest ? msg.timestamp > ownLatest : true)).length;
}

export function ChatList({ chatIds, messages, selected, typingChatIds, onSelect }: Props) {
  return (
    <aside className="chat-list">
      {chatIds.map((chatId) => {
        const lastMessage = [...messages].reverse().find((msg) => msg.chatId === chatId);
        const typing = typingChatIds.includes(chatId);
        const unreadCount = getUnreadCount(chatId, messages, selected);

        return (
          <button
            className={`chat-item ${selected === chatId ? 'active' : ''}`}
            key={chatId}
            onClick={() => onSelect(chatId)}
            type="button"
          >
            <div className="avatar" aria-hidden>
              {TITLES[chatId].slice(0, 1)}
            </div>

            <div className="chat-main">
              <div className="chat-row">
                <div className="chat-title">{TITLES[chatId]}</div>
                <time className="chat-time">{formatTime(lastMessage?.timestamp)}</time>
              </div>
              <div className="chat-row">
                <div className="chat-snippet">{typing ? 'typing…' : lastMessage?.text ?? 'No messages yet'}</div>
                {unreadCount > 0 ? <span className="unread-badge">{unreadCount}</span> : null}
              </div>
            </div>
          </button>
        );
      })}
    </aside>
  );
}
