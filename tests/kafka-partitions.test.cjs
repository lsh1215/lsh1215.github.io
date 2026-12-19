const test = require('node:test');
const assert = require('node:assert/strict');
const { groupState, logs, reads } = require('../src/visualizations/kafka/partition-model.ts');

test('동일 키는 한 파티션에 쌓이고 오프셋은 파티션마다 0부터 시작한다', () => {
  assert.deepEqual(
    logs.map((log) => log.map((r) => r.id)),
    [['M2', 'M5'], ['M1', 'M3', 'M6'], ['M4']],
  );
  for (const log of logs) {
    log.forEach((r, i) => {
      assert.equal(r.offset, i);
      assert.equal(r.key, log[0].key);
    });
  }
});

test('처리 중에는 이전 커밋을 보존하고 완료한 그룹과 파티션만 한 건 전진한다', () => {
  for (const { group, partition, start, commit } of reads) {
    const initial = groupState(start, group, partition);
    const before = groupState(commit - 0.01, group, partition);
    const after = groupState(commit, group, partition);
    assert.equal(before.next, initial.next);
    assert.equal(before.record.offset, initial.next);
    assert.equal(after.next, initial.next + 1);
  }
});

test('B는 자신의 커밋에서 재개하고 재할당이나 타임라인 탐색으로 위치가 바뀌지 않는다', () => {
  const offsets = (t) => [0, 1].map((g) => logs.map((_, p) => groupState(t, g, p).next));
  assert.deepEqual(offsets(21.8), [
    [0, 3, 0],
    [0, 1, 0],
  ]);
  assert.equal(groupState(22.6, 1, 1).record.id, 'M3');
  assert.deepEqual(offsets(25.5), [
    [0, 3, 0],
    [0, 2, 0],
  ]);
  assert.deepEqual(offsets(38), [
    [1, 3, 0],
    [0, 2, 1],
  ]);
  assert.equal(groupState(38, 1, 1).record.id, 'M6');
  assert.equal(groupState(38, 0, 1).record, undefined);
  assert.deepEqual(offsets(15.9), [
    [0, 1, 0],
    [0, 1, 0],
  ]);
  assert.deepEqual(offsets(29), offsets(38));
});
