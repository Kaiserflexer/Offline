import { ChatList } from './components/ChatList';
import { ChatView } from './components/ChatView';
import { ChoicesBar } from './components/ChoicesBar';
import { useStoryEngine } from './components/useStoryEngine';
import { getChatIds } from './engine/engine';

export default function App() {
  const { state, choose, selectChat } = useStoryEngine();
  const chatIds = getChatIds();

  return (
    <main className="app-shell">
      <div className="chat-panel">
        <ChatList
          chatIds={chatIds}
          messages={state.chatMessages}
          selected={state.selectedChatId}
          typingChatIds={state.typingChatIds}
          onSelect={selectChat}
        />

        <section className="chat-column">
          <ChatView selectedChatId={state.selectedChatId} messages={state.chatMessages} typingChatIds={state.typingChatIds} />
          <ChoicesBar choices={state.availableChoices} onChoose={choose} />
          {state.finished ? (
            <div className="epilogue">
              <h2>Offline</h2>
              {state.afterTraces.map((trace) => (
                <p key={trace}>{trace}</p>
              ))}
            </div>
          ) : null}
        </section>
      </div>
    </main>
  );
}
