import { describe, expect, it } from 'vitest';
import { Scheduler } from './scheduler';
import { allConditionsPass } from './conditions';

describe('Scheduler', () => {
  it('runs tasks deterministically in due-time order', () => {
    const scheduler = new Scheduler();
    const events: string[] = [];

    scheduler.schedule(100, () => events.push('late'));
    scheduler.schedule(40, () => events.push('early'));
    scheduler.tick(39);
    expect(events).toEqual([]);
    scheduler.tick(1);
    scheduler.tick(60);
    expect(events).toEqual(['early', 'late']);
  });
});

describe('conditions', () => {
  it('evaluates stat checks', () => {
    expect(
      allConditionsPass(
        [
          { stat: 'trust', op: 'gte', value: 2 },
          { stat: 'stress', op: 'lte', value: 3 },
        ],
        {
          trust: 2,
          warmth: 0,
          stress: 2,
          closure: 0,
          sofia_closeness: 0,
          sofia_closure: 0,
        },
      ),
    ).toBe(true);
  });
});
