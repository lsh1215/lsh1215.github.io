import { drawing, palette } from './drawing.js';
export const lesson = {
  title: '키가 같은 칸에 들어가면 어떻게 찾을까?',
  intro: '해시 테이블에서 키를 찾고, 스킵 리스트에서 원하는 점수 이상의 첫 멤버를 찾아보세요.',
  tabs: ['해시 충돌과 확장', 'ZSET 스킵 리스트'],
  defaults: [1, 0],
  keep: [0],
  refs: [
    ['Redis 7.2 · dict.c', 'https://github.com/redis/redis/blob/7.2/src/dict.c'],
    ['Redis 7.2 · t_zset.c', 'https://github.com/redis/redis/blob/7.2/src/t_zset.c'],
  ],
};
export function scene({ tab, step: s, values: opt, width: W }) {
  const { ink, muted, line, paper, pale, hot, tone, tint } = palette;
  const { box, label, link, cell, begin, end, options, show } = drawing();
  const C = W / 2;
  if (!tab) {
    options([[0, '위치 추적', ['A', 'B', 'C', 'D']]]);
    const all = [
        ['A', 1],
        ['B', 5],
        ['C', 2],
        ['D', 7],
      ],
      [key, h] = all[opt[0]],
      moved = Math.max(0, s - 3),
      expanded = s >= 3;
    const left = [[], [], [], []],
      right = Array.from({ length: 8 }, () => []);
    for (const [k, v] of all) {
      if (k === 'B' && !s) continue;
      if (v % 4 <= moved) right[v % 8].unshift([k, v]);
      else left[v % 4].unshift([k, v]);
    }
    function table(x, w, rows, title, enabled) {
      label(x + w / 2, 23, title, enabled ? ink : muted, 14);
      rows.forEach((row, i) => {
        const y = 43 + i * 36,
          a = enabled && i === h % rows.length;
        box(x, y, w, 32, a ? tint : enabled ? paper : pale, a ? tone : line, 6, a ? 1.8 : 1);
        label(x + 14, y + 16, i, a ? tone : muted, 13);
        link(x + 27, y + 5, x + 27, y + 27, line, 1, false);
        const width = Math.min(55, (w - 48) / 2);
        if (!row.length) label(x + w / 2 + 11, y + 16, enabled ? '빈칸' : '·', muted, 12, 500);
        row.forEach(([k, v], j) => {
          const u = x + 31 + j * (width + 12);
          if (j) link(u - 11, y + 16, u - 1, y + 16, muted, 1.4);
          cell(
            u,
            y + 4,
            width,
            24,
            k + '·' + v,
            k === key ? 2 : s === 2 && i === 1 && rows.length === 4 ? 3 : 0,
            13,
            k,
          );
        });
      });
    }
    const w = C - 12;
    table(4, w, left, s === 6 ? '해제된 기존 표' : '기존 표 · 4칸', s < 6);
    table(C + 8, w, right, s < 3 ? '확장 전' : '새 표 · 8칸', expanded);
    const info =
      !s && key === 'B'
        ? '삽입 대기'
        : h % 4 <= moved
          ? '새 표 ' + (h % 8) + '번'
          : '기존 표 ' + (h % 4) + '번';
    label(4, 209, key + '의 위치', muted, 13, 650, 'start');
    cell(4, 226, w, 32, h + ' % 4 = ' + (h % 4), expanded ? 4 : 1);
    cell(4, 264, w, 32, expanded ? h + ' % 8 = ' + (h % 8) : '확장 전', expanded ? 1 : 4);
    cell(4, 302, w, 29, info, 2, 13);
    return show(
      345,
      'dict  /  키 · 해시값',
      '각 줄이 버킷 하나입니다. A·1은 키 A의 해시값이 1이라는 뜻입니다. %는 나눗셈의 나머지입니다.',
      [
        [
          'B는 어디에 들어갈까?',
          '키를 숫자로 바꾼 값을 **해시값**이라고 합니다. 4칸짜리 표에서는 이 값을 4로 나눈 나머지가 칸 번호입니다. 새 키 B의 해시값은 5입니다.',
          '5를 4로 나눈 나머지는 1입니다. 1번 칸에 있는 A는 어떻게 될까요?',
        ],
        [
          '한 버킷에 두 키 연결',
          '같은 칸을 고르는 **충돌**이 생겼습니다. B를 맨 앞에 넣고 B에서 A로 연결합니다. 두 키의 값은 각각 보존됩니다.',
          'A를 조회할 때 1번 칸에서 가장 먼저 만나는 키는 무엇일까요?',
        ],
        [
          'B를 지나 A 확인',
          '버킷 번호만 같으므로 실제 키를 비교합니다. B가 A와 다르니 다음 연결을 따라가 A를 찾습니다. 이제 표를 두 배로 확장해 봅시다.',
          '칸이 8개가 되면 1과 5가 여전히 같은 칸을 고를까요?',
        ],
        [
          '새 표를 나란히 준비',
          '기존 키를 새 칸에 배치하는 작업이 **리해싱**입니다. 한 번에 옮기면 오래 걸리므로 두 표를 함께 두고 조금씩 옮깁니다. 새로 들어오는 키는 새 표에 넣습니다.',
          '빈 0번을 건너뛰고 1번 버킷 전체를 옮깁니다. A와 B는 각각 어디로 갈까요?',
        ],
        [
          '한 버킷이 두 곳으로',
          '1 % 8은 1, 5 % 8은 5입니다. 이제 A와 B는 다른 버킷에 있습니다. 이사 중에는 기존 표에 키가 없으면 새 표도 확인합니다.',
          '위치 추적에서 C를 골라 보세요. 2번 버킷을 옮겨도 번호가 같을까요?',
        ],
        [
          'C는 번호를 유지',
          '2 % 4와 2 % 8은 모두 2입니다. C가 든 표는 달라졌고 칸 번호는 유지됩니다.',
          'D의 해시값은 7입니다. 기존 3번에서 새 표의 몇 번으로 옮겨질까요?',
        ],
        [
          'D를 7번에 넣고 교체',
          '기존 표에 남은 키가 없어 메모리를 해제합니다. 새 표만으로 모든 키를 찾을 수 있습니다.',
          '해시값이 9인 키가 추가되면 어느 키와 충돌할까요?',
        ],
      ],
      'Redis 7.2의 체이닝과 확장 과정을 단순화했습니다. 해시값을 임의로 정하고 값은 생략했습니다. 확장 시작을 직접 지정하고 단계마다 비어 있지 않은 버킷 하나를 옮깁니다. 실제로는 연산 중에도 이동할 수 있습니다.',
    );
  }
  options([[1, '최소 점수', ['35', '20', '55', '65']]]);
  const goal = [35, 20, 55, 65][opt[1]],
    scores = [0, 10, 20, 30, 40, 50, 60],
    levels = [3, 1, 2, 1, 3, 1, 2],
    events = [];
  let i = 0,
    l = 3;
  while (l) {
    const j = scores.findIndex((_, k) => k > i && levels[k] >= l);
    const go = j >= 0 && scores[j] < goal;
    const reason =
      j < 0
        ? '오른쪽 연결이 없습니다.'
        : `다음 점수는 ${scores[j]}입니다. 기준 ${goal}점${go ? '보다 작습니다.' : scores[j] === goal ? '과 같습니다.' : '보다 큽니다.'}`;
    events.push({
      i,
      l,
      j,
      go,
      desc: [
        events.length ? `${l}층에서 다음 점수 비교` : '가장 높은 층에서 시작',
        `${events.length ? '' : '1층에는 모든 멤버가 점수순으로 있습니다. 위층에서는 중간 멤버를 건너뜁니다. '}${reason} ${go ? '오른쪽으로 갑니다.' : l > 1 ? '현재 멤버에서 한 층 내려갑니다.' : '더 이동하지 않고 다음 멤버를 확인합니다.'}`,
        go
          ? `오른쪽으로 가면 그다음에는 어느 점수와 비교할까요?`
          : l > 1
            ? '한 층 아래에서 오른쪽 연결이 가리키는 점수는 무엇인가요?'
            : '바로 다음 멤버가 조건을 만족하나요?',
      ],
    });
    if (go) i = j;
    else l--;
  }
  const hit = i + 1 < scores.length ? i + 1 : -1;
  events.push({
    i: hit < 0 ? i : hit,
    l: 1,
    j: -1,
    desc: [
      hit < 0 ? '조건에 맞는 멤버 없음' : `${'ABCDEF'[hit - 1]} · ${scores[hit]}점`,
      hit < 0
        ? '마지막 60점도 기준보다 작고 다음 멤버가 없습니다.'
        : `1층에서 마지막으로 지나친 점수는 ${scores[i]}입니다. 바로 다음 ${scores[hit]}점부터 오른쪽으로 읽으면 조건을 만족하는 멤버를 차례로 얻습니다.`,
      '최소 점수를 바꾸면 어느 층에서 처음 경로가 달라질까요?',
    ],
  });
  const e = events[s],
    x = (k) => (W / 7) * (k + 0.5),
    y = (k) => 85 * (3 - k) + 77,
    d = Math.min(54, W / 7 - 11);
  label(C, 20, `목표  ·  ${goal}점 이상인 첫 멤버`, tone, 15);
  for (let z = 3; z >= 1; z--) {
    label(6, y(z) - 31, z + '층', muted, 12, 700, 'start');
    let prev = -1;
    levels.forEach((v, k) => {
      if (v < z) return;
      if (v > z) link(x(k), y(z + 1) + 17, x(k), y(z) - 17, line, 1.4, false, '3 4');
      if (prev >= 0) {
        let now = e.i === prev && e.l === z;
        link(x(prev) + d / 2 + 1, y(z), x(k) - d / 2 - 1, y(z), now ? hot : line, now ? 2 : 1.3);
      }
      prev = k;
    });
  }
  events.slice(0, s).forEach((p, k) => {
    const q = events[k + 1];
    if (p.i !== q.i || p.l !== q.l) link(x(p.i), y(p.l), x(q.i), y(q.l), tone, 2.6, false);
  });
  levels.forEach((v, k) => {
    for (let z = 1; z <= v; z++) {
      const on = e.i === k && e.l === z,
        peek = e.j === k && e.l === z;
      cell(
        x(k) - d / 2,
        y(z) - 16,
        d,
        32,
        k ? scores[k] : '시작',
        on ? 2 : peek ? 3 : events.slice(0, s).some((p) => p.i === k && p.l === z) ? 1 : 0,
        k ? 15 : 12,
      );
    }
    if (k) label(x(k), 285, 'ABCDEF'[k - 1], k === e.i ? tone : muted);
  });
  begin('cursor');
  box(x(e.i) - d / 2 - 2, y(e.l) - 18, d + 4, 36, 'none', tone, 8, 2);
  end();
  cell(
    C - 140,
    309,
    280,
    34,
    s === events.length - 1
      ? hit < 0
        ? '결과 없음'
        : '첫 멤버  ' + 'ABCDEF'[hit - 1]
      : e.j < 0
        ? '다음 연결 없음'
        : `비교  ·  ${scores[e.j]} < ${goal}  ?`,
    1,
  );
  return show(
    358,
    '정렬 집합  /  ZSET',
    '진한 칸은 현재 위치, 주황 테두리는 다음 점수입니다. 기준보다 작으면 오른쪽, 그 외에는 아래로 갑니다. 세로 점선은 같은 멤버의 층을 연결합니다.',
    events.map((e) => e.desc),
    '스킵 리스트를 쓰는 ZSET을 그렸습니다. 1층에는 모든 멤버가 점수순으로 있고 무작위로 높이가 정해진 일부 멤버만 위층에 있습니다. 동점은 멤버의 바이트 순서로 정렬합니다. 멤버 조회용 dict와 작은 집합의 listpack 표현은 생략했습니다.',
  );
}
