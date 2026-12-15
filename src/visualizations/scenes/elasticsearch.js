import { drawing, palette } from './drawing.js';
export const lesson = {
  title: '‘밤 바다’를 검색하면 어떤 문서가 남을까?',
  intro:
    '짧은 제목 네 개를 단어별로 정리한 뒤, 검색어 두 개를 모두 포함한 문서와 하나라도 포함한 문서를 비교합니다.',
  tabs: ['역색인 만들기', '검색하기'],
  defaults: [0, 0],
  keep: [0, 1],
  refs: [
    [
      'Elastic · 전문 검색의 원리',
      'https://www.elastic.co/docs/solutions/search/full-text/how-full-text-works',
    ],
    [
      'Elastic · match 쿼리',
      'https://www.elastic.co/docs/reference/query-languages/query-dsl/query-dsl-match-query',
    ],
    [
      'Lucene · 포스팅',
      'https://lucene.apache.org/core/9_9_2/core/org/apache/lucene/index/PostingsEnum.html',
    ],
  ],
};
export function scene({ tab, step: s, values: opt, width: W }) {
  const { ink, muted, line, paper, hot, tone, tint } = palette;
  const { box, label, dot, cell, begin, end, options, show } = drawing();
  const queries = ['밤 바다', '밤 낮', '산 밤'],
    [a, b] = queries[opt[0]].split(' '),
    and = !opt[1];
  options(
    tab
      ? [
          [0, '검색어', queries],
          [1, '조건', ['AND', 'OR']],
        ]
      : [],
  );
  const docs = ['밤 바다 밤', '밤 산', '낮 바다', '낮 산'].map((d) => d.split(' ')),
    terms = ['낮', '바다', '밤', '산'];
  const indexed = tab ? 4 : Math.max(0, s - 1),
    post = (t) => docs.map((d, i) => (i < indexed ? d.flatMap((v, j) => (v === t ? [j + 1] : [])) : [])),
    ids = (t) => post(t).flatMap((p, i) => (p.length ? [i + 1] : []));
  const A = ids(a),
    B = ids(b),
    res = and ? A.filter((i) => B.includes(i)) : [...new Set([...A, ...B])].sort(),
    names = (arr) => arr.map((v) => 'D' + v).join(', ') || '없음';
  const C = W / 2,
    X = 60,
    dx = (W - X - 6) / 4,
    mid = (i) => X + dx * (i + 0.5),
    match = (t) => tab && ((s >= 1 && t === a) || (s >= 2 && t === b));
  label(6, 15, '원문  /  제목', muted, 13, 700, 'start');
  docs.forEach((d, i) => {
    const x = 5 + (i % 2) * C,
      y = 32 + Math.floor(i / 2) * 40;
    const on = tab ? s >= 3 && res.includes(i + 1) : i === Math.max(0, indexed - 1);
    begin('doc' + i);
    box(x, y, C - 10, 34, on ? tint : paper, on ? tone : line, 7, on ? 1.7 : 1);
    label(x + 19, y + 17, 'D' + (i + 1), on ? tone : muted, 13, 750);
    end();
    const w = Math.min(50, (C - 51) / 3);
    if ((tab && s === 0) || (!tab && (s === 0 || (i >= indexed && !(s === 1 && i === 0)))))
      label(x + 41, y + 17, d.join(' '), ink, 14, 600, 'start');
    else
      d.forEach((t, j) =>
        cell(x + 37 + j * (w + 2), y + 5, w, 24, t, tab ? (match(t) ? 1 : 4) : on ? 1 : 4, 13),
      );
  });
  label(6, 135, '역색인  /  용어 사전과 포스팅 목록', muted, 13, 700, 'start');
  docs.forEach((_, i) => label(mid(i), 166, 'D' + (i + 1), muted, 13));
  terms.forEach((t, j) => {
    const y = 183 + j * 41,
      active = match(t) || (!tab && indexed && docs[indexed - 1].includes(t));
    cell(5, y, 47, 32, t, active ? 2 : 4);
    post(t).forEach((p, i) => {
      const x = mid(i) - dx / 2 + 3;
      if (!p.length) {
        label(mid(i), y + 16, '·', line, 20);
        return;
      }
      begin('posting' + j + i, 'doc' + i);
      cell(
        x,
        y,
        dx - 6,
        32,
        'D' + (i + 1),
        tab ? (match(t) ? (s >= 3 && res.includes(i + 1) ? 2 : 1) : 0) : i === indexed - 1 ? 1 : 0,
        14,
      );
      if (p.length > 1) {
        dot(x + dx - 10, y + 3, 9, hot);
        label(x + dx - 10, y + 3, p.length, paper, 11);
      }
      end();
    });
  });
  if (tab) {
    docs.forEach((_, i) => {
      const ok = res.includes(i + 1);
      cell(
        mid(i) - dx / 2 + 3,
        365,
        dx - 6,
        30,
        s < 3 ? '?' : ok ? 'D' + (i + 1) : '제외',
        s < 3 ? 4 : ok ? 2 : 4,
        13,
      );
    });
    label(28, 380, and ? 'AND' : 'OR', tone, 13);
  } else {
    let t = [
      '원문 네 개를 준비했습니다',
      'D1  ·  밤 / 바다 / 밤',
      '밤  ·  D1에서 2회  ·  위치 1, 3',
      '밤  ·  D1, D2',
      '바다  ·  D1, D3',
      '등록한 단어 4개  ·  포스팅 8개',
    ][s];
    cell(6, 362, W - 12, 35, t, 1, 14);
  }
  const steps = tab
    ? [
        [
          '검색어도 단어로 나누기',
          `색인할 때와 같은 규칙을 적용하면 두 단어 **${a}**, **${b}**로 나뉩니다. 사전에서 각 단어를 찾고 연결된 문서 번호를 읽습니다.`,
          `‘${a}’ 행에는 어떤 문서가 있나요?`,
        ],
        [
          `‘${a}’ 목록 읽기`,
          `첫 목록은 **${names(A)}**입니다. 같은 단어가 반복돼도 문서 번호는 한 번만 기록합니다.`,
          `다음 ‘${b}’ 목록에도 보일 번호가 있나요?`,
        ],
        [
          `‘${b}’ 목록 읽기`,
          `두 번째 목록은 **${names(B)}**입니다. ${and ? 'AND는 두 목록에 모두 있는 번호만 남깁니다.' : 'OR는 한 목록에라도 있는 번호를 모으고 중복을 제거합니다.'}`,
          `${and ? '두 줄 모두' : '한 줄 이상'} 칠해진 열은 몇 개인가요?`,
        ],
        [
          `${and ? '교집합' : '합집합'} · ${res.length}건`,
          res.length
            ? `검색 조건을 통과한 문서는 **${names(res)}**입니다. 위쪽 원문에서 해당 제목을 확인해 보세요.`
            : '각각의 단어는 있어도 두 단어가 한 문서에 같이 나오지 않습니다.',
          `조건만 ${and ? 'OR' : 'AND'}로 바꿔 보세요. 어떤 번호가 ${and ? '추가될' : '빠질'}까요?`,
        ],
      ]
    : [
        [
          '문서에서 단어로',
          'D1부터 D4까지는 문서 번호입니다. 매번 모든 제목을 읽지 않도록 **단어에서 문서를 찾는 표**를 미리 만듭니다.',
          'D1을 공백으로 나누면 ‘밤’은 몇 번 나오나요?',
        ],
        [
          '분석기가 만든 세 토큰',
          '분석기가 검색 단위인 **토큰**을 만듭니다. D1의 첫째와 셋째 토큰은 같은 단어입니다.',
          '‘밤’ 행에 D1을 두 번 써야 할까요?',
        ],
        [
          '한 문서에 포스팅 하나',
          '특정 단어가 등장한 문서의 기록을 **포스팅**이라고 합니다. ‘밤’ 행에는 D1 한 건에 빈도 2와 위치 1, 3을 함께 기록합니다.',
          'D2의 ‘밤 산’을 넣으면 어느 두 행이 달라질까요?',
        ],
        [
          '같은 단어의 목록 늘리기',
          '‘밤’의 포스팅 목록에 D2를 덧붙입니다. ‘산’에는 첫 번호 D2가 생깁니다.',
          'D3의 ‘낮 바다’에서 D1과 공유하는 단어는 무엇인가요?',
        ],
        [
          '바다에 D3 추가',
          '‘바다’가 들어 있는 문서는 이제 D1과 D3입니다. ‘낮’의 첫 포스팅도 생겼습니다.',
          'D4를 넣으면 ‘산’ 목록의 번호는 무엇이 될까요?',
        ],
        [
          '단어에서 문서로',
          '‘산’에 D2와 D4가 모였습니다. 고유한 단어를 정렬한 **용어 사전**에서 각 단어의 목록을 찾을 수 있습니다.',
          '검색하기로 넘어가 보세요. ‘밤’과 ‘바다’가 모두 있는 문서는 무엇일까요?',
        ],
      ];
  return show(
    410,
    tab ? 'match  /  ' + queries[opt[0]] + ' · ' + (and ? 'AND' : 'OR') : '제목 필드  /  문서 4개',
    '한 행을 가로로 읽으면 그 단어의 문서 목록입니다. 주황 숫자는 한 문서에서 반복된 횟수입니다.',
    steps,
    '한 세그먼트의 text 필드를 공백으로만 나눕니다. 위치는 1부터 세고 문서 번호를 열에 맞춰 펼쳤습니다. 빈칸과 미리 표시한 사전은 설명용입니다. 검색은 match의 불리언 조건만 다루며 구문 일치와 점수순 정렬은 생략합니다.',
  );
}
