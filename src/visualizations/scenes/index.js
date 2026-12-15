import * as rdb from './rdb.js';
import * as redis from './redis.js';
import * as elasticsearch from './elasticsearch.js';
import * as prometheus from './prometheus.js';
import * as clickhouse from './clickhouse.js';
export const scenes = { rdb, redis, elasticsearch, prometheus, clickhouse };
export function changeOption(lesson, state, index, value) {
  if (state.values[index] === value) return state;
  const values = state.values.slice();
  values[index] = value;
  const step = lesson.keep.includes(index)
    ? (lesson.switchStep?.(state.tab, state.step, index, value) ?? state.step)
    : 0;
  return { ...state, values, step };
}
