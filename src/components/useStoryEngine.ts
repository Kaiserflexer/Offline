import { useEffect, useMemo, useState } from 'react';
import { StoryEngine } from '../engine/engine';
import { loadState, saveState } from '../engine/storage';
import type { CharacterId, EngineState } from '../engine/types';

export function useStoryEngine() {
  const engine = useMemo(() => new StoryEngine(loadState()), []);
  const [state, setState] = useState<EngineState>(engine.getState());

  useEffect(() => engine.subscribe(setState), [engine]);

  useEffect(() => {
    saveState(state);
  }, [state]);

  useEffect(() => {
    let prev = performance.now();
    let raf = 0;

    const loop = (now: number) => {
      const delta = now - prev;
      prev = now;
      engine.tick(delta);
      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [engine]);

  return {
    state,
    choose: (choiceId: string) => engine.choose(choiceId),
    selectChat: (chatId: CharacterId) => engine.selectChat(chatId),
  };
}
