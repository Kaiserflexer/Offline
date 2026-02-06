export type CharacterId = 'sofia' | 'kirill' | 'marina' | 'unknown';

export interface Stats {
  trust: number;
  warmth: number;
  stress: number;
  closure: number;
  sofia_closeness: number;
  sofia_closure: number;
}

export type ConditionOperator = 'gte' | 'lte' | 'eq';

export interface Condition {
  stat: keyof Stats;
  op: ConditionOperator;
  value: number;
}

export interface MessageEvent {
  chatId: CharacterId;
  author: 'them' | 'you';
  text: string;
  typingMs?: number;
}

export interface Choice {
  id: string;
  label: string;
  next: string;
  effects?: Partial<Stats>;
  conditions?: Condition[];
}

export interface Node {
  id: string;
  messages?: MessageEvent[];
  choices?: Choice[];
  next?: string;
  effects?: Partial<Stats>;
  conditionals?: Array<{ conditions: Condition[]; next: string }>;
  end?: boolean;
  after?: string[];
}

export interface Chapter {
  id: string;
  title: string;
  startNode: string;
  nodes: Node[];
}

export interface StoryBundle {
  chapters: string[];
}

export interface ChatMessage {
  id: string;
  chatId: CharacterId;
  author: 'them' | 'you';
  text: string;
  timestamp: number;
}

export interface EngineState {
  stats: Stats;
  activeChapterIndex: number;
  currentNodeId: string;
  chatMessages: ChatMessage[];
  availableChoices: Choice[];
  typingChatIds: CharacterId[];
  selectedChatId: CharacterId;
  finished: boolean;
  afterTraces: string[];
}
