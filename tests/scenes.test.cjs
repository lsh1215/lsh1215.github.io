const { test } = require('node:test');
const assert = require('node:assert/strict');
const { scenes, changeOption } = require('../src/visualizations/scenes/index.js');

function frame(name, tab, step, values, width = 600) {
  return scenes[name].scene({ tab, step, values, width });
}

test('다섯 주제의 모든 조합에서 단계·선택값·도형이 일치하고 되감기가 가능하다', () => {
  for (const width of [320, 480, 680]) {
    let count = 0;
    for (const [name, { lesson, scene }] of Object.entries(scenes)) {
      lesson.tabs.forEach((_, tab) => {
        const start = { tab, step: 0, width, values: lesson.defaults };
        const { groups } = scene(start);
        const variants = groups.reduce(
          (states, [index, , items]) =>
            states.flatMap((state) => items.map((_, i) => changeOption(lesson, state, index, i))),
          [start],
        );
        for (const state of variants) {
          const first = scene(state);
          first.steps.forEach((step, i) => {
            const model = scene({ ...state, step: i });
            assert.ok(step.every((text) => text.length));
            assert.deepEqual(model.steps[i], step);
            assert.ok(model.shapes.length);
            assert.doesNotMatch(JSON.stringify(model.shapes), /NaN|undefined|:null/);
            for (const [index, , items] of groups) {
              items.forEach((_, value) => {
                const next = changeOption(lesson, { ...state, step: i }, index, value);
                assert.ok(scene(next).steps[next.step], name);
              });
            }
            count++;
          });
          assert.deepEqual(scene(state), first);
        }
      });
    }
    assert.equal(count, 198);
  }
});

test('분할 이후 25의 주소는 B-Tree의 부모와 B+Tree의 리프에 각각 남는다', () => {
  const keyY = (type, key) =>
    frame('rdb', 1, 3, [type, 0]).shapes.find((el) => el.props['data-key'] === key)?.children[0].props.y;
  assert.equal(keyY(0, 'key25'), 33);
  assert.equal(keyY(0, 'sep25'), undefined);
  assert.equal(keyY(1, 'key25'), 170);
  assert.equal(keyY(1, 'sep25'), 33);
});

test('조건 하나를 바꿨을 때 나타나는 실제 결과', () => {
  const labels = (...args) =>
    frame(...args)
      .shapes.map((s) => s.text)
      .filter(Boolean);
  assert.ok(labels('redis', 0, 3, [1, 0]).includes('기존 표 1번'));
  assert.ok(labels('redis', 0, 4, [1, 0]).includes('새 표 5번'));
  assert.equal(frame('elasticsearch', 1, 3, [0, 0]).steps[3][0], '교집합 · 1건');
  assert.equal(frame('elasticsearch', 1, 3, [0, 1]).steps[3][0], '합집합 · 3건');
  assert.ok(labels('prometheus', 2, 3, [0, 1]).includes('시간이 겹치는 청크 2개'));
  for (const id of [0, 1])
    assert.ok(labels('clickhouse', 1, 1, [id, 0]).some((t) => t.startsWith('후보 그래뉼 2개')));
  assert.equal(frame('clickhouse', 1, 3, [0, 0]).steps[3][0], '금액 8만 원');
  assert.equal(frame('clickhouse', 1, 3, [1, 0]).steps[3][0], '일치 행 없음');
});
