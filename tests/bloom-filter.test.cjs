const { test } = require('node:test');
const assert = require('node:assert/strict');
const {
  empty,
  first,
  both,
  broken,
  write,
  probe,
  estimate,
} = require('../src/visualizations/reading/bloom-filter/model.ts');

test('A와 B는 5번을 공유하고 같은 ID를 다시 넣어도 배열이 바뀌지 않는다', () => {
  assert.equal(empty.join(''), '000000000000');
  assert.equal(first.join(''), '010001000100');
  assert.equal(both.join(''), '010101000110');
  assert.deepEqual(write(both, 'A'), both);
});

test('조회는 배열을 바꾸지 않고, C를 제외하지만 D의 거짓 양성은 통과시킨다', () => {
  const bits = Object.freeze([...both]);
  for (const id of ['A', 'B', 'D']) {
    assert.deepEqual(probe(bits, id), { values: [1, 1, 1], maybe: true });
  }
  assert.deepEqual(probe(bits, 'C'), { values: [1, 0, 1], maybe: false });
});

test('A의 비트를 끄면 B까지 놓치고, B만 재구축하면 다시 찾는다', () => {
  assert.deepEqual(probe(broken, 'B'), { values: [1, 0, 1], maybe: false });
  const rebuilt = write(empty, 'B');
  assert.equal(probe(rebuilt, 'B').maybe, true);
  assert.equal(probe(rebuilt, 'A').maybe, false);
});

test('거짓 양성은 없는 ID에만 적용하며 목표치를 낮추면 필요한 공간이 늘어난다', () => {
  const result = estimate(90, 1);
  assert.equal(result.reads, 10900);
  assert.equal(result.saved, 89100);
  assert.equal(result.falsePositives, 900);
  assert.equal(result.megabytes.toFixed(2), '11.98');
  assert.equal(estimate(0, 1).saved, 0);
  assert.equal(estimate(100, 0.1).reads, 100);
  assert.ok(estimate(90, 0.01).megabytes > result.megabytes);
});
