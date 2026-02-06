import type { Condition, Stats } from './types';

export function evaluateCondition(condition: Condition, stats: Stats): boolean {
  const value = stats[condition.stat];
  if (condition.op === 'gte') return value >= condition.value;
  if (condition.op === 'lte') return value <= condition.value;
  return value === condition.value;
}

export function allConditionsPass(conditions: Condition[] | undefined, stats: Stats): boolean {
  if (!conditions || conditions.length === 0) return true;
  return conditions.every((condition) => evaluateCondition(condition, stats));
}
