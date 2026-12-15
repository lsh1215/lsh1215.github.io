import { drawing, palette } from './drawing.js';
export const lesson = {
  title: '같은 키를 찾는데, 왜 한 층 더 내려갈까?',
  intro:
    'B-Tree와 B+Tree에서 40번 주문을 찾아보세요. 두 트리 모두 루트에 40이 있지만, 행 주소가 있는 곳은 다릅니다.',
  tabs: ['기초와 탐색', '리프 분할', '범위 탐색'],
  defaults: [1, 0],
  keep: [0, 1],
  // Match equivalent scan positions when switching between a parent visit and a leaf link.
  switchStep(tab, step, index, value) {
    return tab === 2 && index === 0 ? (value ? [0, 1, 2, 2, 3, 3] : [0, 1, 3, 5])[step] : step;
  },
  refs: [
    [
      'OpenDSA · B-Tree와 B+Tree',
      'https://opendsa-server.cs.vt.edu/ODSA/Books/eu/cs330/spring-2025/EU-CS330/html/BTree.html',
    ],
    ['UC Berkeley · 분할과 탐색', 'https://cs186berkeley.net/notes/note4/'],
  ],
};
export function scene({ tab, step: s, values: opt, width: W }) {
  const { ink, muted, line, paper, pale, hot, warm, tone, tint } = palette;
  const { box, label, dot, link, cell, begin, end, options, show } = drawing();

  const plus = !!opt[0],
    k = [40, 20, 55][opt[1]],
    split = tab === 2 || (tab === 1 && s >= 3),
    over = tab === 1 && s === 2;
  options([[0, '구조', ['B-Tree', 'B+Tree']], ...(tab === 0 ? [[1, '주문 번호', ['40', '20', '55']]] : [])]);
  let root = split ? [25, 40] : [40],
    leaves = [
      over ? [10, 20, 25, 30] : split ? [10, 20] : [10, 20, 30],
      ...(split ? [plus ? [25, 30] : [30]] : []),
      plus ? [40, 50, 60] : [50, 60],
    ];
  const stop = !plus && k === 40,
    ix = k < 40 ? 0 : 1,
    C = W / 2;
  let route =
    tab === 0
      ? s && !stop
        ? ix
        : -1
      : tab === 1
        ? s && s < 3
          ? 0
          : -1
        : s === 0
          ? -1
          : Math.min(2, plus ? s - 1 : Math.floor((s - 1) / 2));
  const gap = split ? 18 : 24,
    unit = (W - 12 + gap) / leaves.length,
    cw = Math.min(46, (unit - gap - 6) / (split ? 3 : over ? 4 : 3));
  const center = (i) => 6 + unit * i + (unit - gap) / 2;
  const span = (i) => leaves[i].length * cw + 6;
  const results = plus
    ? [[], [20], [20, 25, 30], [20, 25, 30, 40, 50], [20, 25, 30, 40, 50], [20, 25, 30, 40, 50]]
    : [[], [20], [20, 25], [20, 25, 30], [20, 25, 30, 40], [20, 25, 30, 40, 50]];
  const got = tab === 2 ? results[s] : [];
  label(C, 18, plus ? '루트  ·  경계 키' : '루트  ·  키와 행 주소', muted, 13);
  leaves.forEach((_, i) => {
    const x = center(i),
      u = C + (i - (leaves.length - 1) / 2) * 48,
      active = route === i && !(tab === 2 && !plus && s % 2 === 0) && !(tab === 2 && plus && s > 1);
    link(u, 83, x, 164, active ? tone : line, active ? 2.6 : 1.5);
    dot(u, 83, 4, active ? tone : ink);
    const range = split
      ? ['25 미만', plus ? '25 이상 40 미만' : '25 초과 40 미만', plus ? '40 이상' : '40 초과'][i]
      : i === 0
        ? '40 미만'
        : plus
          ? '40 이상'
          : '40 초과';
    const w = range.length > 6 ? 86 : 61;
    cell(x - w / 2, 121, w, 25, range, active ? 1 : 4, 12);
  });
  function node(keys, x, y, w, internal, idx) {
    const width = keys.length * w;
    box(
      x - width / 2 - 3,
      y - 4,
      width + 6,
      54,
      paper,
      over && idx === 0 ? hot : idx === route && idx >= 0 ? tone : ink,
      8,
      1.6,
    );
    keys.forEach((v, j) => {
      const l = x - width / 2 + j * w,
        record = !internal || !plus;
      let active =
        tab === 0 ? v === k && (internal || s > 0) : tab === 1 ? v === 25 : got.includes(v) && record;
      const color = active ? (tab === 1 ? hot : tone) : ink;
      begin((record ? 'key' : 'sep') + v, 'key' + v);
      box(l + 1, y, w - 2, 46, active ? (tab === 1 ? warm : tint) : pale, 'none', 4);
      label(l + w / 2, y + 15, v, color, w < 31 ? 14 : 17, 800);
      if (record) {
        box(l + w / 2 - 8, y + 29, 16, 11, color, 'none', 2);
        link(l + w / 2 - 4, y + 34.5, l + w / 2 + 4, y + 34.5, paper, 1.5, false);
      } else label(l + w / 2, y + 34, '경계', muted, 11);
      end();
    });
  }
  node(root, C, 33, 48, true, -1);
  leaves.forEach((a, i) => {
    const x = center(i);
    node(a, x, 170, cw, false, i);
    label(x, 239, '리프 ' + (split ? ['A', 'C', 'B'][i] : ['A', 'B'][i]), i === route ? tone : muted, 13);
    if (plus && i < leaves.length - 1) {
      const on = tab === 2 && s >= i + 2;
      link(
        x + span(i) / 2 + 2,
        193,
        center(i + 1) - span(i + 1) / 2 - 2,
        193,
        on ? tone : muted,
        on ? 2.3 : 1.6,
      );
    }
  });
  if (tab === 2) {
    label(C, 270, '읽은 주문 번호  ·  20 이상 50 이하', muted, 13);
    got.forEach((v, j) => cell(C + (j - got.length / 2) * 43, 286, 39, 29, v, 2));
    if (!got.length) label(C, 300, '시작 위치 찾기', tone);
  } else
    cell(
      C - 135,
      270,
      270,
      36,
      tab === 0
        ? `찾을 키  ${k}   ·   ${s === 0 ? '루트 비교' : stop ? '루트에서 일치' : s === 1 ? '리프 확인' : k === 55 ? '일치 없음' : '리프에서 일치'}`
        : `왼쪽 리프  ${leaves[0].length} / 3칸   ·   ${['삽입 전', '25 삽입 예정', '용량 초과', '분할 완료'][s]}`,
      over ? 3 : 1,
    );
  let steps;
  if (tab === 0)
    steps = [
      [
        '맨 위 노드에서 시작',
        `여러 키를 한데 담은 상자가 **노드**입니다. 맨 위 노드를 루트라고 해요. 주문 번호인 **키 ${k}**를 루트의 40과 비교합니다.`,
        k === 40
          ? '40이 보입니다. 이 칸에 주문 행을 찾아갈 주소도 있나요?'
          : `키 ${k}의 범위는 왼쪽일까요, 오른쪽일까요?`,
      ],
      [
        stop ? '루트에서 찾은 40' : `${ix ? '오른' : '왼'}쪽 포인터를 따라가기`,
        stop
          ? 'B-Tree에서는 내부 노드에도 키와 행 주소가 함께 있습니다. 40 아래의 작은 표식이 가리키는 주소로 주문을 읽습니다.'
          : `${k === 40 ? 'B+Tree의 40은 오른쪽 범위가 시작되는 값입니다.' : '키 ' + k + '의 값이 40보다 ' + (ix ? '큽니다.' : '작습니다.')} **포인터**는 다음 노드의 위치를 담습니다. 화살표를 따라가면 자식이 없는 **리프**에 닿습니다.`,
        stop ? '리프에서도 40을 찾을 수 있을까요?' : `리프에서 ${k}와 같은 번호가 보이나요?`,
      ],
      [
        k === 55 ? '50과 60 사이가 비었습니다' : `${k}번 주문의 주소 확인`,
        k === 55
          ? '리프의 키는 정렬돼 있습니다. 50 다음이 60이므로 55는 없습니다. 다른 범위의 노드를 읽을 필요도 없습니다.'
          : `${stop ? '루트' : '리프'}의 ${k} 아래 표식이 행 주소입니다. ${plus ? '모든 행 주소가 리프에 모여 있어요.' : '내부 노드에서 일치하면 그 자리에서 탐색을 마칠 수 있어요.'}`,
        '40을 선택하고 구조를 바꿔 보세요. 어디에서 탐색이 끝날까요?',
      ],
    ];
  if (tab === 1)
    steps = [
      [
        '세 칸이 모두 찬 리프',
        '새 주문 25를 넣습니다. 이 그림에서 노드 하나는 키를 세 개까지 담습니다.',
        '25가 들어갈 리프에는 빈칸이 있나요?',
      ],
      [
        '20과 30 사이에 삽입',
        '25는 40보다 작아 리프 A로 갑니다. 정렬 순서를 지키려면 30을 한 칸 밀어야 합니다.',
        '한 칸이 모자라면 네 개의 키를 어떻게 나눌까요?',
      ],
      [
        '한 칸 초과',
        `임시로 네 키를 늘어놓았습니다. ${plus ? '두 개씩 나누고 오른쪽 묶음의 첫 키를 부모에 복사합니다.' : '가운데 두 키 중 큰 쪽을 행 주소와 함께 부모로 옮깁니다.'}`,
        '25가 부모로 올라가면 리프에도 25가 남을까요?',
      ],
      [
        plus ? '25를 경계로 복사' : '25와 주소를 부모로 이동',
        plus
          ? '새 리프 C는 25부터 시작합니다. 부모에 경계 25와 포인터를 추가하고 A와 B 사이에 C를 연결합니다.'
          : '25는 이제 부모에만 있습니다. 리프 A에는 10과 20, C에는 30이 남습니다. 부모에서 두 리프로 갈 수 있습니다.',
        '구조를 전환해 보세요. 25의 행 주소는 어디에 있나요?',
      ],
    ];
  if (tab === 2)
    steps = plus
      ? [
          [
            '20이 들어갈 리프 찾기',
            '분할을 마친 트리에서 20부터 50까지 읽습니다. 20은 첫 경계 25보다 작습니다.',
            '어느 리프부터 시작할까요?',
          ],
          [
            'A에서 20 읽기',
            '10은 범위 밖입니다. 20을 읽고 나니 리프 A가 끝났습니다.',
            '루트로 돌아가지 않고 C에 갈 수 있는 선은 어느 것인가요?',
          ],
          [
            '옆 리프 C에서 25와 30 읽기',
            '리프끼리 키 순서대로 연결됩니다. C에는 25의 실제 행 주소도 있어서 부모를 다시 읽을 필요가 없습니다.',
            'B에서 어디까지 읽어야 할까요?',
          ],
          [
            'B에서 40과 50 읽기',
            '60은 상한 50을 넘습니다. 이후의 키도 모두 더 크므로 탐색을 끝냅니다.',
            'B-Tree에서 같은 값을 모으려면 어떤 노드를 다시 거칠까요?',
          ],
        ]
      : [
          [
            '20부터 50까지',
            '분할 이후의 트리입니다. 작은 키부터 순서대로 읽습니다.',
            '20은 어느 자식에 있을까요?',
          ],
          [
            'A에서 20 읽기',
            '왼쪽 리프의 끝에 닿았습니다. 다음 키 25의 주소는 부모에 있습니다.',
            'C로 곧장 가면 어떤 주문이 빠질까요?',
          ],
          [
            '부모에서 25 읽기',
            '부모의 키도 결과에 포함합니다. 다음 차례는 25와 40 사이의 자식입니다.',
            '30은 어디에 있나요?',
          ],
          [
            'C에서 30 읽기',
            'C를 모두 읽었습니다. 그다음 키를 찾으려면 부모로 돌아갑니다.',
            '부모에서 아직 읽지 않은 키는 무엇일까요?',
          ],
          ['부모에서 40 읽기', '40 다음은 오른쪽 자식에 있습니다.', 'B의 50과 60 중 어느 값까지 포함할까요?'],
          [
            'B에서 50까지 읽기',
            '60은 상한 밖입니다. 부모와 자식을 오가며 다섯 주소를 모았습니다.',
            'B+Tree에서는 어느 화살표가 이 왕복을 줄일까요?',
          ],
        ];
  return show(
    tab === 2 ? 324 : 318,
    '주문 인덱스  /  ' + (plus ? 'B+Tree' : 'B-Tree'),
    '숫자는 키, 아래의 짧은 막대는 행 주소입니다. 사선은 자식 포인터' +
      (plus ? ', 가로 화살표는 다음 리프를 가리킵니다.' : '입니다.'),
    steps,
    '중복 키가 없는 교재 모형입니다. 노드당 최대 3키, 삽입 후 분할을 택했습니다. 부모까지 넘치면 위로 분할이 이어질 수 있습니다. B+Tree의 내부 노드 분할에서는 경계 키 하나를 위로 옮깁니다.',
  );
}
