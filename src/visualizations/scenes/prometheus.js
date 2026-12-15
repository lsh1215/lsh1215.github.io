import { drawing, palette } from './drawing.js';
export const lesson = {
  title: '같은 시각에 측정한 두 방의 온도는 어디에 쌓일까?',
  intro:
    '두 방에서 30분마다 온도를 보냅니다. 라벨로 값을 구분하고, 시간순으로 묶은 다음 필요한 구간만 다시 꺼내 보세요.',
  tabs: ['라벨과 시계열', '청크와 블록', '구간 조회'],
  defaults: [0, 0],
  keep: [0, 1],
  refs: [
    ['Prometheus · 데이터 모델', 'https://prometheus.io/docs/concepts/data_model/'],
    ['Prometheus · 로컬 저장소', 'https://prometheus.io/docs/prometheus/latest/storage/'],
  ],
};
export function scene({ tab, step: s, values: opt, width: W }) {
  const { ink, muted, line, paper, tone, tint } = palette;
  const { box, label, dot, link, cell, begin, end, options, show } = drawing();
  const r = opt[0],
    room = (k) => 'AB'[k],
    t = (i) => 10 + Math.floor(i / 2) + ':' + (i % 2 ? '30' : '00'),
    temp = [
      [20, 21, 24, 22, 23, 25, 22, 21],
      [16, 18, 17, 19, 20, 18, 17, 16],
    ];
  const periods = [
      [2, 3],
      [3, 4],
      [4, 5],
    ],
    [lo, hi] = periods[opt[1]];
  options(
    tab === 1
      ? []
      : [
          [0, tab ? '조회할 방' : '먼저 올 라벨', ['room="A"', 'room="B"']],
          ...(tab ? [[1, '시간', ['11:00~11:30', '11:30~12:00', '12:00~12:30']]] : []),
        ],
  );
  if (!tab) {
    const pending = s < 2 ? r : 1 - r;
    if (s < 3) begin('incoming' + pending);
    cell(
      6,
      9,
      W - 12,
      38,
      s === 3
        ? '11:00  ·  두 방의 샘플 저장 완료'
        : `11:00   room="${room(pending)}"   ${temp[pending][2]} °C`,
      2,
      15,
    );
    if (s < 3) end();
    const x = (i) => W * (0.2 + 0.3 * i);
    for (let k = 0; k < 2; k++) {
      const y = 66 + 136 * k,
        on = s >= 1 && pending === k && s < 3;
      box(6, y, W - 12, 120, on ? tint : paper, on ? tone : line, 10, on ? 2 : 1);
      label(17, y + 18, `room_temperature_celsius{room="${room(k)}"}`, on ? tone : ink, 13, 720, 'start');
      const points = s === 3 || (s >= 2 && k === r) ? 3 : 2;
      const Y = (i) => y + 85 - (temp[k][i] - 16) * 4;
      for (let i = 0; i < 3; i++) {
        label(x(i), y + 103, t(i), muted, 12);
        if (i >= points) {
          cell(x(i) - 19, y + 52, 38, 29, '?', on ? 1 : 4);
          continue;
        }
        if (i) link(x(i - 1), Y(i - 1), x(i), Y(i), tone, 2, false);
        if (i === 2) begin('point' + k, 'incoming' + k);
        dot(x(i), Y(i), i === 2 ? 6 : 4, tone);
        label(x(i), Y(i) - 15, temp[k][i] + '°', ink, 14);
        if (i === 2) end();
      }
    }
    return show(
      336,
      '수집 중인 영역  /  Head',
      '점 하나는 시각과 값을 담은 샘플입니다. 같은 줄의 점들은 측정 항목과 라벨이 모두 같습니다.',
      [
        [
          '어떤 기준으로 줄을 고를까?',
          `측정 항목인 **메트릭** 이름은 room_temperature_celsius입니다. **라벨** room은 어느 방인지 알려 줍니다. 11시에 ${room(r)}에서 ${temp[r][2]}도가 도착합니다.`,
          '어느 줄의 물음표를 채워야 할까요?',
        ],
        [
          `room="${room(r)}" 일치`,
          `메트릭 이름과 전체 라벨 조합이 같은 샘플들이 하나의 **시계열**입니다. 온도가 변해도 ${room(r)}의 시계열은 그대로입니다.`,
          '11시의 값은 10시 30분보다 높을까요, 낮을까요?',
        ],
        [
          `${room(r)}에 ${temp[r][2]}도 추가`,
          `시계열 ${room(r)}의 끝에 새 점을 붙였습니다. 곧이어 같은 시각의 ${room(1 - r)} 샘플이 도착합니다.`,
          '시각이 같으면 앞서 넣은 점이 덮어써질까요?',
        ],
        [
          '같은 시각, 서로 다른 두 점',
          'A의 24도와 B의 17도는 라벨이 달라 각각 저장됩니다. 처음 보는 room="C"가 오면 시계열이 하나 더 생깁니다.',
          '먼저 올 라벨을 바꾸고 이전 단계로 가 보세요. 두 샘플이 모두 도착한 결과도 달라질까요?',
        ],
      ],
      '한 메트릭에 room 라벨만 둔 예시입니다. 시간순으로 도착하는 숫자 샘플만 다루며 각 시계열에서 같은 시각의 중복 수집은 없습니다.',
    );
  }
  const read = tab === 2,
    chunk = read || s >= 1,
    blocks = read || s >= 2;
  const include = (k) => k * 4 <= hi && k * 4 + 3 >= lo,
    selected = (i) => i >= lo && i <= hi;
  const showIndex = read || s === 3,
    dy = showIndex ? 169 : 146;
  for (let b = 0; b < 2; b++) {
    const y = 10 + b * dy,
      chosen = read && s >= 1 && include(b);
    box(
      5,
      y,
      W - 10,
      showIndex ? 157 : 134,
      chosen ? tint : paper,
      chosen ? tone : blocks ? muted : line,
      10,
      chosen ? 2 : 1,
    );
    label(
      16,
      y + 19,
      (blocks ? '블록 ' + (b + 1) : '시간대 ' + (b + 1)) +
        '   ·   ' +
        t(b * 4) +
        ' 이상 ' +
        t(b * 4 + 4) +
        ' 미만',
      chosen ? tone : ink,
      13,
      720,
      'start',
    );
    if (showIndex) {
      const desc =
        read && chosen && s >= 2
          ? '색인  ·  room="' + room(r) + '"  →  시계열 ' + room(r)
          : '색인  ·  room="A"  /  room="B"';
      cell(13, y + 33, W - 26, 21, desc, read && chosen && s >= 2 ? 1 : 4, 12);
    }
    for (let k = 0; k < 2; k++) {
      const row = y + (showIndex ? 63 : 40) + k * 45,
        hit = chosen && s >= 2 && k === r;
      cell(13, row, 35, 36, room(k), hit ? 2 : 4);
      const slot = (W - 60) / 4;
      for (let p = 0; p < 2; p++) {
        const start = b * 4 + p * 2,
          left = 53 + p * slot * 2,
          active = hit && s >= 3 && (selected(start) || selected(start + 1));
        if (chunk)
          box(
            left,
            row - 2,
            slot * 2 - 6,
            40,
            active ? tint : paper,
            active ? tone : hit ? tone : line,
            6,
            active ? 2 : 1,
          );
        for (let j = 0; j < 2; j++) {
          const i = start + j,
            x = left + (slot * 2 - 6) * (0.25 + j * 0.5),
            yes = active && s === 4 && selected(i);
          if (yes) box(x - 23, row, 46, 36, tone, tone, 5);
          label(x, row + 9, t(i), yes ? paper : muted, 11);
          label(x, row + 26, temp[k][i] + '°', yes ? paper : ink, 14, 750);
        }
      }
    }
  }
  const answer = temp[r]
    .slice(lo, hi + 1)
    .map((v, j) => t(lo + j) + '  ' + v + '°')
    .join('     ·     ');
  cell(
    6,
    showIndex ? 357 : 311,
    W - 12,
    40,
    read
      ? [
          `방 ${room(r)}   ·   ${t(lo)} ~ ${t(hi)}`,
          `시간대가 겹치는 블록 ${[0, 1].filter(include).length}개`,
          `블록 색인  ·  room="${room(r)}"`,
          `시간이 겹치는 청크 ${Math.floor(hi / 2) - Math.floor(lo / 2) + 1}개`,
          answer,
        ][s]
      : [
          '시계열 2개  ·  샘플 16개',
          '시계열마다 청크 4개',
          '블록 2개  ·  블록마다 청크 4개',
          '블록마다 색인 + 청크 + 메타데이터',
        ][s],
    2,
    14,
  );
  return show(
    showIndex ? 410 : 364,
    '저장된 온도  /  room_temperature_celsius',
    'A와 B는 방 라벨입니다. ' +
      (chunk ? '두 값을 감싼 테두리는 청크, ' : '') +
      (blocks ? '큰 테두리는 시간 구간별 블록입니다.' : '큰 테두리는 두 시간 단위로 나눈 관찰 구간입니다.'),
    read
      ? [
          [
            '시간으로 블록 고르기',
            `방 ${room(r)}의 ${t(lo)}부터 ${t(hi)}까지 저장된 샘플을 찾습니다. 각 블록은 시작 시각을 포함하고 끝 시각은 제외합니다.`,
            '요청한 시각이 모두 한 블록 안에 있나요?',
          ],
          [
            include(0) && include(1) ? '정오 경계에서 두 블록 선택' : `블록 ${include(0) ? 1 : 2} 선택`,
            '12시 정각은 두 번째 블록에 속합니다. 시간대가 겹치는 블록 안에서 메트릭과 라벨을 찾습니다.',
            `room="${room(r)}"에 맞는 줄은 어디인가요?`,
          ],
          [
            '색인에서 시계열 확인',
            `선택된 블록의 색인으로 ${room(r)}의 시계열을 찾습니다. 각 청크의 시간 범위와 저장 위치를 확인합니다.`,
            '필요한 두 점은 같은 청크에 있나요?',
          ],
          [
            '시간이 겹치는 청크 읽기',
            '겹치는 청크를 풀어 개별 샘플의 시각을 확인합니다. 한 청크 안에도 요청 범위를 벗어난 값이 있을 수 있습니다.',
            '강조된 청크 안에서 정확히 어느 두 값이 남을까요?',
          ],
          [
            '시각 순서로 두 값 반환',
            `방 ${room(r)}에서 ${t(lo)}에 ${temp[r][lo]}도, ${t(hi)}에 ${temp[r][hi]}도였습니다.`,
            '방만 바꾸면 선택되는 블록과 청크 중 무엇이 달라질까요?',
          ],
        ]
      : [
          [
            '시계열마다 여덟 개의 점',
            '두 방을 4시간 관찰한 결과입니다. 같은 방에서 시간순으로 쌓인 샘플을 묶어 압축하면 연속된 구간을 한 단위로 다룰 수 있습니다.',
            '샘플 두 개씩 묶는다면 방 하나에 몇 묶음이 생길까요?',
          ],
          [
            '한 시계열 안에서 청크 만들기',
            '**청크**는 한 시계열의 연속된 샘플을 압축한 묶음입니다. 여기서는 방마다 네 청크가 됩니다.',
            '두 시간 동안 두 방에서 만들어진 청크는 모두 몇 개인가요?',
          ],
          [
            '같은 시간대의 청크를 한 블록에',
            '**블록**은 일정 시간대의 여러 시계열을 함께 보관합니다. 블록마다 A의 두 청크와 B의 두 청크가 들어갑니다.',
            '나중에 B의 온도만 읽으려면 무엇을 함께 저장해야 할까요?',
          ],
          [
            '색인으로 청크 위치 찾기',
            '각 블록에는 메트릭과 라벨로 시계열을 찾는 색인, 청크 데이터, 블록의 시간 범위 같은 메타데이터가 있습니다.',
            '11시 30분과 12시의 값을 함께 읽으려면 블록을 몇 개 확인할까요?',
          ],
        ],
    '설명을 위해 청크를 두 샘플로 고정했습니다. 실제 크기는 달라지며 초기 2시간 블록은 나중에 더 긴 블록으로 병합될 수 있습니다. ' +
      (read
        ? '저장소에서 양 끝을 포함해 읽는 예시입니다. PromQL 범위 벡터는 왼쪽 경계를 제외합니다.'
        : '이미 모은 샘플의 논리적 구성을 보여 줍니다. 디스크 기록 시점과 복구용 로그는 생략했습니다.'),
  );
}
