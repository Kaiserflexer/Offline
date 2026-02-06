import { allConditionsPass } from './conditions';
import { Scheduler } from './scheduler';
import { getChapter, getNode, getStoryBundle } from './story';
import type { CharacterId, ChatMessage, Choice, EngineState, Node, Stats } from './types';

const DEFAULT_STATS: Stats = {
  trust: 0,
  warmth: 0,
  stress: 0,
  closure: 0,
  sofia_closeness: 0,
  sofia_closure: 0,
};

const CHATS: CharacterId[] = ['kirill', 'marina', 'unknown', 'sofia'];

const BASE_TYPING_MS = 600;

export class StoryEngine {
  private scheduler = new Scheduler();
  private listeners = new Set<(state: EngineState) => void>();
  private state: EngineState;
  private messageCounter = 0;

  constructor(savedState: EngineState | null) {
    this.state = savedState ?? this.createInitialState();
    if (!savedState) {
      this.startCurrentNode();
    }
  }

  subscribe(listener: (state: EngineState) => void): () => void {
    this.listeners.add(listener);
    listener(this.snapshot());
    return () => this.listeners.delete(listener);
  }

  getState(): EngineState {
    return this.snapshot();
  }

  tick(deltaMs: number): void {
    this.scheduler.tick(deltaMs);
  }

  choose(choiceId: string): void {
    const choice = this.state.availableChoices.find((item) => item.id === choiceId);
    if (!choice) return;

    this.applyEffects(choice.effects);
    this.state.availableChoices = [];
    this.state.currentNodeId = choice.next;
    this.emit();
    this.startCurrentNode();
  }

  selectChat(chatId: CharacterId): void {
    this.state.selectedChatId = chatId;
    this.emit();
  }

  private createInitialState(): EngineState {
    const bundle = getStoryBundle();
    const firstChapterId = bundle.chapters[0];
    const firstChapter = getChapter(firstChapterId);

    return {
      stats: { ...DEFAULT_STATS },
      activeChapterIndex: 0,
      currentNodeId: firstChapter.startNode,
      chatMessages: [],
      availableChoices: [],
      typingChatIds: [],
      selectedChatId: 'kirill',
      finished: false,
      afterTraces: [],
    };
  }

  private startCurrentNode(): void {
    if (this.state.finished) return;

    const bundle = getStoryBundle();
    const chapterId = bundle.chapters[this.state.activeChapterIndex];
    const chapter = getChapter(chapterId);
    const node = getNode(chapter, this.state.currentNodeId);

    this.applyEffects(node.effects);

    let cursor = 0;
    node.messages?.forEach((message) => {
      const typingMs = message.typingMs ?? BASE_TYPING_MS + Math.max(0, message.text.length * 16);
      this.scheduler.schedule(cursor, () => {
        if (message.author === 'them') {
          this.addTyping(message.chatId);
        }
        this.emit();
      });
      this.scheduler.schedule(cursor + typingMs, () => {
        this.removeTyping(message.chatId);
        this.pushMessage(message.chatId, message.author, message.text);
        this.emit();
      });
      cursor += typingMs + 250;
    });

    this.scheduler.schedule(cursor, () => {
      this.resolveNodeOutcome(node);
    });
  }

  private resolveNodeOutcome(node: Node): void {
    if (node.conditionals) {
      const target = node.conditionals.find((branch) => allConditionsPass(branch.conditions, this.state.stats));
      if (target) {
        this.state.currentNodeId = target.next;
        this.emit();
        this.startCurrentNode();
        return;
      }
    }

    const choices = (node.choices ?? []).filter((choice) => allConditionsPass(choice.conditions, this.state.stats));
    if (choices.length > 0) {
      this.state.availableChoices = choices;
      this.emit();
      return;
    }

    if (node.next) {
      this.state.currentNodeId = node.next;
      this.emit();
      this.startCurrentNode();
      return;
    }

    if (node.end) {
      this.state.afterTraces = node.after ?? [];
      this.advanceChapter();
    }
  }

  private advanceChapter(): void {
    const bundle = getStoryBundle();
    if (this.state.activeChapterIndex + 1 >= bundle.chapters.length) {
      this.state.finished = true;
      this.emit();
      return;
    }

    this.state.activeChapterIndex += 1;
    const nextChapter = getChapter(bundle.chapters[this.state.activeChapterIndex]);
    this.state.currentNodeId = nextChapter.startNode;
    this.state.availableChoices = [];
    this.emit();
    this.startCurrentNode();
  }

  private applyEffects(effects?: Partial<Stats>): void {
    if (!effects) return;
    for (const key of Object.keys(effects) as (keyof Stats)[]) {
      this.state.stats[key] += effects[key] ?? 0;
    }
  }

  private addTyping(chatId: CharacterId): void {
    if (!this.state.typingChatIds.includes(chatId)) {
      this.state.typingChatIds.push(chatId);
    }
  }

  private removeTyping(chatId: CharacterId): void {
    this.state.typingChatIds = this.state.typingChatIds.filter((item) => item !== chatId);
  }

  private pushMessage(chatId: CharacterId, author: 'them' | 'you', text: string): void {
    const msg: ChatMessage = {
      id: `m_${++this.messageCounter}`,
      chatId,
      author,
      text,
      timestamp: Date.now() + this.messageCounter,
    };
    this.state.chatMessages.push(msg);
    if (author === 'them') {
      this.state.selectedChatId = chatId;
    }
  }

  private snapshot(): EngineState {
    return {
      ...this.state,
      stats: { ...this.state.stats },
      chatMessages: [...this.state.chatMessages],
      availableChoices: [...this.state.availableChoices],
      typingChatIds: [...this.state.typingChatIds],
      afterTraces: [...this.state.afterTraces],
    };
  }

  private emit(): void {
    const snapshot = this.snapshot();
    this.listeners.forEach((listener) => listener(snapshot));
  }
}

export function getChatIds(): CharacterId[] {
  return CHATS;
}
