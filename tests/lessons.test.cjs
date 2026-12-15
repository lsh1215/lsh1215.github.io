const { test } = require('node:test');
const assert = require('node:assert/strict');
const { BTree } = require('../src/visualizations/models/btree.js');
const { RedisDict, fnv1a, encodingOf } = require('../src/visualizations/models/redis-dict.js');
const { SkipList } = require('../src/visualizations/models/skiplist.js');
const { InvertedIndex, SegmentEngine } = require('../src/visualizations/models/es-index.js');
const { PrometheusTSDB } = require('../src/visualizations/models/prometheus-tsdb.js');
const { ClickHouseMergeTree } = require('../src/visualizations/models/clickhouse-merge-tree.js');
const { seeds, batch, points } = require('../src/visualizations/examples.js');

test('27 삽입 시 승격과 복사의 차이', () => {
  for (const mode of ['btree', 'bplus']) {
    const m = new BTree({ order: 4, mode });
    m.bulkLoad(seeds);
    const history = m.insert(27).steps;
    assert.deepEqual(m.keysInOrder(), [12, 18, 24, 27, 31, 36]);
    assert.deepEqual(m.root.keys, mode === 'btree' ? [18, 27] : [24, 31]);
    assert.equal(
      m
        .snapshot()
        .nodes.flatMap((n) => n.keys)
        .filter((k) => k === 31).length,
      mode === 'btree' ? 1 : 2,
    );
    if (mode === 'bplus') assert.deepEqual(m.rangeScan(18, 35).found, [18, 24, 27, 31]);
    m.remove(27);
    assert.equal(history.at(-1).tree.keyCount, 6);
    assert.deepEqual(m.validate(), []);
  }
});
test('충돌한 키는 리해싱 후 다른 버킷에서 조회된다', () => {
  const db = new RedisDict(4);
  db.bulkSet([
    ['A12', 'blue'],
    ['C07', 'red'],
    ['B21', '7'],
  ]);
  assert.deepEqual(
    ['A12', 'C07'].map((k) => fnv1a(k) & 3),
    [3, 3],
  );
  db.set('B12', '8');
  assert.equal(db.rehashing, true);
  db.rehashAll();
  assert.deepEqual(
    ['A12', 'C07'].map((k) => db.findEntry(k).idx),
    [7, 3],
  );
  assert.equal(encodingOf('한'.repeat(14)).enc, 'embstr');
  assert.equal(encodingOf('한'.repeat(15)).enc, 'raw');
  assert.equal(encodingOf('9223372036854775808').enc, 'embstr');
});
test('스킵 리스트의 span은 건너뛴 원소 수와 같다', () => {
  let rolls = [0.8, 0.1, 0.15, 0.9, 0.8, 0.2, 0.8, 0.9];
  const list = new SkipList(() => rolls.shift() ?? 0.9);
  list.bulk([
    [6, '가'],
    [14, '나'],
    [22, '다'],
    [30, '라'],
    [38, '마'],
  ]);
  assert.equal(list.head.span[2], 2);
  assert.equal(list.head.forward[2].span[1], 2);
  list.insert(25, '바');
  assert.equal(
    list.order().findIndex((n) => n.member === '라'),
    4,
  );
  assert.deepEqual(list.validate(), []);
});
test('교집합과 합집합, 삭제와 flush 전후의 독립적인 화면', () => {
  const ix = new InvertedIndex();
  ix.bulk(['blue moon', 'blue sky', 'moon moon sky', 'blue moon over the sea']);
  assert.deepEqual(
    ix
      .search('blue moon', 'AND')
      .at(-1)
      .deco.ranked.map((r) => r.doc),
    [0, 3],
  );
  assert.equal(ix.search('blue moon', 'OR').at(-1).deco.ranked.length, 4);
  const m = new SegmentEngine();
  m.index(3);
  const frame = m.refresh()[0];
  m.deleteDoc();
  const last = m.flush()[0];
  assert.deepEqual(frame.snap.segments[0].deleted, []);
  assert.equal(frame.snap.translog.length, 3);
  assert.equal(last.snap.translog.length, 0);
});
test('샘플을 더 쓰지 않고 라벨만 바꾸면 1, 2, 4, 8개 시계열로 나뉜다', () => {
  for (let n = 0; n < 4; n++) {
    const db = new PrometheusTSDB();
    db.bulk(
      points.map((p) => ({
        ...p,
        labels: Object.fromEntries(Object.entries(p.labels).slice(0, n)),
      })),
    );
    assert.equal(db.snapshot().series.length, 2 ** n);
  }
});
test('희소 인덱스는 실제 일치 행을 놓치지 않고 상태 코드만으로 묶음을 거르지 않는다', () => {
  for (const size of [2, 3, 4, 6]) {
    const db = new ClickHouseMergeTree({ granuleSize: size });
    db.bulkInsert([batch(0)]);
    const pred = { service: 'api', fromDay: '12-10', toDay: '12-10' };
    const before = db.query(pred).at(-1).snap.lastQuery;
    if (size === 3) assert.equal(before.rowsRead, 3);
    assert.equal(
      db.query({ ...pred, status: 200 }).at(-1).snap.lastQuery.rowsRead,
      before.rowsRead,
    );
    db.insertRows(batch(1));
    db.mergeParts();
    for (const service of ['api', 'cdn', 'web', undefined]) {
      const rows = db.parts[0].rows.filter(
        (r) => (!service || r.service === service) && r.day === '12-10',
      );
      const q = db.query({ ...pred, service }).at(-1).snap.lastQuery;
      assert.deepEqual(
        q.matchedRows,
        rows.map((r) => r.id),
      );
    }
  }
});
