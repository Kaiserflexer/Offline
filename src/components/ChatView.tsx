import { useEffect, useRef } from 'react';
import type { CharacterId, ChatMessage } from '../engine/types';

const TITLES: Record<CharacterId, string> = {
  sofia: 'Sofia',
  kirill: 'Kirill',
  marina: 'Marina',
  unknown: 'Unknown Number',
};

type Props = {
  selectedChatId: CharacterId;
  messages: ChatMessage[];
  typingChatIds: CharacterId[];
};

export function ChatView({ selectedChatId, messages, typingChatIds }: Props) {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const filtered = messages.filter((msg) => msg.chatId === selectedChatId);
  const isTyping = typingChatIds.includes(selectedChatId);

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      const viewport = viewportRef.current;
      if (viewport) {
        viewport.scrollTop = viewport.scrollHeight;
      }
    });

    return () => cancelAnimationFrame(id);
  }, [filtered.length, isTyping]);

  return (
    <section className="chat-view">
      <header className="chat-header">{TITLES[selectedChatId]}</header>
      <div className="message-viewport" ref={viewportRef}>
        {filtered.map((message) => (
          <article key={message.id} className={`message-bubble ${message.author === 'you' ? 'out' : 'in'}`}>
            {message.text}
          </article>
        ))}
        {isTyping ? (
          <div className="typing-indicator">
            <span />
            <span />
            <span />
          </div>
        ) : null}
      </div>
    </section>
  );
}
