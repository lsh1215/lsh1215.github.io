import { drawing, palette } from './drawing.js';
export const lesson = {
  title: '주문 한 건을 찾는데 왜 여러 행을 읽을까?',
  intro:
    '주문 12건을 두 번에 나눠 저장합니다. 정렬된 컬럼을 따라가며 읽을 범위를 얼마나 줄일 수 있는지 확인해 보세요.',
  tabs: ['저장하기', '주문 찾기', '파트 병합'],
  defaults: [0, 0],
  keep: [0, 1],
  refs: [
    [
      'ClickHouse · MergeTree',
      'https://clickhouse.com/docs/engines/table-engines/mergetree-family/mergetree',
    ],
    ['ClickHouse · 희소 인덱스', 'https://clickhouse.com/docs/primary-indexes'],
    ['ClickHouse · 파트 병합', 'https://clickhouse.com/docs/parts'],
  ],
};
export function scene({ tab, step: s, values: opt, width: W }) {
  const { ink, muted, line, paper, tone, tint } = palette;
  const { box, label, link, cell, options, show } = drawing();
  const search = tab === 1,
    merging = tab === 2,
    merged = merging && s >= 1,
    target = [35, 36, 22, 9][opt[0]],
    col = opt[1] + 1;
  options(
    search
      ? [
          [0, '주문 ID', ['35', '36', '22', '9']],
          [1, '조회 컬럼', ['금액', '지역']],
        ]
      : [],
  );
  const raw = [
    [
      [35, 8, '대전'],
      [10, 3, '서울'],
      [50, 7, '인천'],
      [15, 9, '부산'],
      [60, 4, '광주'],
      [30, 6, '대구'],
    ],
    [
      [42, 4, '대구'],
      [22, 5, '서울'],
      [62, 8, '대전'],
      [32, 2, '인천'],
      [12, 9, '부산'],
      [52, 3, '광주'],
    ],
  ];
  const sort = (a) => a.slice().sort((x, y) => x[0] - y[0]),
    rows = sort(raw.flat()),
    parts = merged ? [rows.slice(0, 6), rows.slice(6)] : tab || s ? raw.map(sort) : raw;
  const granular = tab === 0 ? s >= 2 : !merged || s >= 2,
    indexed = tab === 0 ? s >= 3 : !merged || s >= 2;
  const names = ['ID', '금액', '지역'],
    unit = col === 1 ? '만 원' : '',
    dx = (W - 60) / 6;
  let count = 0;
  if (merged) box(3, 3, W - 6, 354, paper, tone, 11, 1.5);
  parts.forEach((part, k) => {
    const y = 8 + k * 176;
    if (!merged) box(3, y, W - 6, 168, paper, line, 10);
    label(
      13,
      y + 17,
      merged ? `새 파트 C   ·   ${k ? '7~12' : '1~6'}행` : (!tab && !s ? '입력 묶음 ' : '파트 ') + 'AB'[k],
      ink,
      14,
      750,
      'start',
    );
    label(
      W - 15,
      y + 17,
      indexed ? '인덱스 키 3개' : granular ? '그래뉼 3개' : tab || s ? 'ID 오름차순' : '입력 순서',
      muted,
      12,
      600,
      'end',
    );
    const top = y + 61;
    if (indexed) label(27, y + 43, '색인', tone, 12);
    names.forEach((name, j) =>
      label(27, top + 15 + j * 33, name, search && s >= 2 && j !== 0 && j !== col ? muted : ink, 13),
    );
    for (let g = 0; g < 3; g++) {
      const start = part[g * 2][0],
        next = part[g * 2 + 2]?.[0] ?? Infinity,
        x = 50 + g * dx * 2;
      const candidate = target >= start && target <= next;
      if (candidate) count++;
      const active = search && s >= 1 && candidate;
      if (granular)
        box(x, top - 2, dx * 2 - 3, 101, active ? tint : paper, active ? tone : line, 6, active ? 2 : 1);
      if (indexed) {
        cell(x + 1, y + 31, dx * 2 - 5, 23, start, active ? 2 : search && s ? 4 : 1, 14);
        link(x + dx / 2, y + 54, x + dx / 2, top + 1, active ? tone : muted, 1.1);
      } else if (granular) label(x + dx, y + 44, 'G' + (g + 1), tone, 13);
      for (let z = 0; z < 2; z++) {
        const row = part[2 * g + z];
        row.forEach((v, j) => {
          const selected = active && (j === 0 || j === col);
          const mode = search
            ? s === 0
              ? 0
              : !candidate
                ? 4
                : s === 1
                  ? 0
                  : !selected
                    ? 4
                    : s === 2
                      ? 1
                      : row[0] === target
                        ? 2
                        : 4
            : !granular && j === 0
              ? 1
              : granular && !j && !z
                ? 1
                : 0;
          cell(
            x + z * dx + 2,
            top + j * 33 + 2,
            dx - 7,
            27,
            v,
            mode,
            dx < 48 ? 12 : 14,
            'v' + row[0] + '-' + j,
          );
        });
      }
    }
  });
  const found = rows.find((r) => r[0] === target),
    answer = found ? `${names[col]} ${found[col]}${unit}` : '일치 행 없음';
  cell(
    5,
    373,
    W - 10,
    36,
    search
      ? [
          `ID = ${target}  ·  ${names[col]} 조회`,
          `후보 그래뉼 ${count}개 / 6개`,
          count ? `${count * 2}행 × 2컬럼 확인` : '읽을 행 없음',
          answer,
        ][s]
      : merging
        ? ['파트 A + 파트 B', 'ID 순서로 병합한 12행', '새 파트 C  ·  그래뉼 6개'][s]
        : ['입력 2회  ·  전체 12행', 'ORDER BY ID', '그래뉼 하나에 2행', '12행  ·  인덱스 키 6개'][s],
    2,
    14,
  );
  let steps = search
    ? [
        [
          '첫 ID만 비교하기',
          `첫 ID와 다음 그래뉼의 첫 ID 사이에 찾는 값이 있으면 후보로 남깁니다. 마지막 묶음에는 상한을 두지 않습니다. 주문 번호 **${target}**의 후보 범위를 파트마다 찾으세요.`,
          target === 9
            ? '모든 시작값보다 작은 ID도 살펴볼 묶음이 있을까요?'
            : '각 파트에서 어느 시작값 아래를 읽어야 할까요?',
        ],
        [
          `${count}개 그래뉼 선택`,
          count
            ? `A의 시작값 ${target === 22 ? 10 : 30}, B의 시작값 ${target === 22 ? 12 : 32}에서 시작하는 묶음이 남습니다. 마크에는 각 컬럼에서 이 묶음을 찾을 위치 정보가 있습니다.`
            : '두 파트의 최솟값은 10과 12입니다. 정렬되어 있으므로 9는 어느 쪽에도 들어갈 수 없습니다.',
          count
            ? `${names[col]}을 출력하고 ID를 비교하려면 어떤 컬럼을 건너뛸 수 있나요?`
            : '남은 후보가 없다면 몇 행을 읽을까요?',
        ],
        [
          count ? '필요한 두 컬럼만 읽기' : '컬럼 읽기 생략',
          count
            ? `후보 ${count * 2}행의 ID와 ${names[col]}만 확인합니다. ${names[3 - col]} 컬럼은 쿼리에 쓰이지 않습니다. 색인에 기록되지 않은 두 번째 행도 비교해야 합니다.`
            : '읽을 그래뉼이 없어 실제 데이터에 접근할 필요가 없습니다.',
          count ? `후보 중 ID가 정확히 ${target}인 행은 몇 개인가요?` : '조건을 만족하는 결과가 남을까요?',
        ],
        [
          answer,
          found
            ? `ID가 ${target}인 행만 남겼습니다. 희소 인덱스는 읽을 범위를 줄이고 실제 ID 비교가 결과를 확정합니다.`
            : count
              ? '후보 안에 요청한 ID가 없습니다. 시작값 사이에 있는 모든 정수가 저장돼 있다는 보장은 없습니다.'
              : '시작값만으로 모든 후보를 제외했습니다.',
          '35와 36을 번갈아 선택해 보세요. 후보가 같은데 결과가 다른 이유는 무엇일까요?',
        ],
      ]
    : merging
      ? [
          [
            '각자 정렬된 두 파트',
            '파트 A의 끝은 60이고 B의 시작은 12입니다. 같은 파티션 안의 두 파트를 백그라운드에서 병합한다고 가정합니다.',
            '두 묶음의 첫 ID를 작은 순서로 꺼내면 10 다음에는 무엇이 올까요?',
          ],
          [
            '10 다음에 B의 12 배치',
            '두 파트에서 아직 꺼내지 않은 첫 행끼리 비교하고 작은 ID의 행 전체를 옮깁니다. 새 파트의 모든 컬럼이 같은 순서를 따릅니다.',
            '첫 행부터 두 개씩 묶으면 첫 세 그래뉼은 어떤 ID로 시작하나요?',
          ],
          [
            '새 경계에 맞춰 색인 생성',
            '새 파트의 앞쪽 세 묶음은 10, 15, 30으로 시작합니다. 새 파트가 기존 파트를 대체합니다. 일반 MergeTree는 같은 키의 행도 유지합니다.',
            '35를 찾을 때 후보로 남는 그래뉼은 두 개에서 몇 개로 줄었나요?',
          ],
        ]
      : [
          [
            '가로로 컬럼 따라 읽기',
            '세로 한 줄이 주문 한 건입니다. ID, 금액, 지역처럼 같은 항목을 모은 것이 **컬럼**입니다. 두 입력을 각각 ID 순으로 정렬합니다.',
            '첫 묶음에서 ID 10이 맨 앞으로 가면 금액과 지역은 무엇이 따라갈까요?',
          ],
          [
            '각 입력을 정렬해 파트로 저장',
            '10과 함께 3만 원, 서울이 이동했습니다. **파트**는 이렇게 각 컬럼을 같은 행 순서로 저장한 불변 데이터 묶음입니다.',
            '각 파트를 앞에서부터 두 행씩 나누면 몇 묶음이 될까요?',
          ],
          [
            '두 행씩 그래뉼 구성',
            '각 컬럼에서 같은 행 구간을 묶은 단위가 **그래뉼**입니다. 범위를 고를 때 이 단위로 읽거나 건너뜁니다.',
            'A에서 각 묶음의 첫 ID만 적으면 어떤 세 숫자가 남나요?',
          ],
          [
            '첫 키만 담은 희소 인덱스',
            'A는 10, 30, 50만 기록합니다. 전체 행 수보다 적은 키로 범위를 좁힐 수 있어 **희소 인덱스**라고 합니다.',
            '35가 색인에 없어도 35번 주문을 찾을 수 있을까요?',
          ],
        ];
  return show(
    421,
    search ? `ID = ${target}인 주문  /  ${names[col]} 조회` : '주문 데이터  /  금액 단위는 만 원',
    '가로줄 하나가 컬럼이고, 같은 세로 위치의 세 값이 주문 한 건입니다. ' +
      (search ? '회색은 이 단계에서 제외한 값입니다.' : '첫 ID가 그래뉼의 시작값이 됩니다.'),
    steps,
    '한 파티션, Wide 형식, 기본 키와 정렬 키 모두 ID인 예시입니다. 그래뉼을 2행으로 고정했습니다. 실제 크기는 설정과 데이터에 따라 달라집니다. 중복 키가 가능해 다음 시작값과 같은 경우도 후보에 포함합니다. 마크 파일과 압축 블록의 물리적 읽기, PREWHERE 최적화는 생략했습니다.',
  );
}
