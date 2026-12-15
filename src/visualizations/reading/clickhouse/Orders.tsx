import { useEffect, useState } from 'react';
import './orders.css';

const parts = [
  [10, 15, 30, 35, 50, 60],
  [12, 22, 32, 42, 52, 62],
];
const prices = [3, 9, 6, 8, 7, 4];
const regions = ['서울', '부산', '대구', '대전', '인천', '광주'];

function Receipt({ id }: { id: number }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 48 56"
      fill="none"
      stroke="currentColor"
      strokeLinejoin="round"
      strokeWidth="1.6"
    >
      <path d="M4 3H34L44 13V53L39 50L34 53L29 50L24 53L19 50L14 53L9 50L4 53Z" fill="var(--ch-face)" />
      <path d="M34 3V13H44 M10 11H23 M10 15H18" />
      <text
        x="24"
        y="35"
        fontSize="19"
        fontWeight="730"
        textAnchor="middle"
        fill="currentColor"
        stroke="none"
      >
        {id}
      </text>
      <path d="M11 40v5m3-5v5m2-5v5m4-5v5m4-5v5m2-5v5m4-5v5m2-5v5m4-5v5" />
    </svg>
  );
}

export function OrderColumns() {
  const [position, choose] = useState(0);
  const id = parts[0][position];
  return (
    <figure className="ch-plate ch-columns">
      <div className="ch-title">
        <strong>파트 A의 주문서</strong>
        <span>금액 단위는 만 원</span>
      </div>
      <div className="ch-rack">
        <div className="ch-col">
          <b>번호</b>
          {parts[0].map((item, i) => (
            <button
              key={item}
              type="button"
              onClick={() => choose(i)}
              aria-pressed={position === i}
              aria-label={item + '번 주문'}
            >
              {item}
            </button>
          ))}
        </div>
        {[prices, regions].map((values, j) => (
          <div className="ch-col" key={j}>
            <b>{j ? '지역' : '금액'}</b>
            {values.map((value, i) => (
              <span key={i} data-hit={position === i}>
                {value}
              </span>
            ))}
          </div>
        ))}
        <div className="ch-cursor" style={{ left: (position * 100) / 6 + '%' }} />
      </div>
      <div className="ch-slip" aria-live="polite">
        <Receipt id={id} />
        <strong>{id}번 주문</strong>
        <span>{prices[position]}만 원</span>
        <span>{regions[position]}</span>
      </div>
      <figcaption>
        번호를 누르면 세 컬럼에서 같은 자리의 값을 꺼냅니다. {id}번은 모두 {position + 1}번째 칸입니다.
      </figcaption>
    </figure>
  );
}

export function MarkReader() {
  const [granule, select] = useState(1);
  const block = Math.floor(granule / 2);
  const offset = (granule % 2) * 2;
  const start = block * 4;
  const ids = parts[0].slice(granule * 2, granule * 2 + 2);
  return (
    <figure className="ch-plate ch-marks">
      <div className="ch-title">
        <strong>파트 A · 금액 컬럼</strong>
        <span>첫 키 선택</span>
      </div>
      <div className="ch-keys" role="group" aria-label="그래뉼의 첫 키">
        {parts[0]
          .filter((_, i) => i % 2 === 0)
          .map((id, i) => (
            <button type="button" key={id} onClick={() => select(i)} aria-pressed={i === granule}>
              {id}
            </button>
          ))}
      </div>
      <div className="ch-coordinates" aria-live="polite">
        <div>
          <b>마크 {granule}</b>
          <span>블록 {block}</span>
          <span>오프셋 {offset}</span>
        </div>
        <div className="ch-heading">
          <b>1</b> 파일에서 압축 블록 찾기
        </div>
        <div className="ch-blocks">
          {[0, 1].map((n) => (
            <div key={n} data-hit={block === n}>
              <svg
                aria-hidden="true"
                width="26"
                height="25"
                viewBox="0 0 26 25"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinejoin="round"
              >
                <path d="M2 7L13 2L24 7L13 12Z" fill="currentColor" fillOpacity=".24" />
                <path d="M2 7V12L13 17L24 12V7M2 12V17L13 22L24 17V12M13 12V22" />
              </svg>
              블록 {n}
            </div>
          ))}
        </div>
        <div className="ch-heading">
          <b>2</b> 압축을 푼 뒤 시작 위치 찾기
        </div>
        <div className="ch-buffer">
          {[0, 1, 2, 3].map((i) => {
            const price = prices[start + i];
            return (
              <div key={i} data-hit={i === offset || i === offset + 1}>
                <span>{price ? i : ''}</span>
                {price && <b>{price}만 원</b>}
              </div>
            );
          })}
          <svg
            className="ch-pointer"
            style={{ left: 12.5 + offset * 25 + '%' }}
            aria-hidden="true"
            width="16"
            height="16"
            viewBox="0 0 16 16"
          >
            <path d="M8 0V14M2 8L8 14L14 8" stroke="currentColor" fill="none" strokeWidth="2" />
          </svg>
        </div>
        <div className="ch-readout">
          {ids[0]}번과 {ids[1]}번의 금액은 각각 {prices[2 * granule]}만 원과 {prices[2 * granule + 1]}만
          원입니다.
        </div>
      </div>
      <figcaption>
        Wide 형식의 예입니다. 실제 바이트 위치는 블록 번호와 블록 안의 칸 번호로 단순화했습니다. 둘 다 0부터
        셉니다.
      </figcaption>
    </figure>
  );
}

// Keep each order's origin throughout the merge, including when the reader steps backwards.
function merge(inputs: number[][]) {
  const cursors = inputs.map(() => 0);
  const result: { id: number; part: number; index: number }[] = [];
  while (true) {
    const heads = inputs.map((ids, i) => ids[cursors[i]] ?? Infinity);
    const id = Math.min(...heads);
    if (id === Infinity) return result;
    const part = heads.indexOf(id);
    result.push({ id, part, index: cursors[part]++ });
  }
}
const orders = merge(parts);

export function MergeOrders() {
  const [count, step] = useState(0);
  const [playing, play] = useState(false);
  const next = orders[count];
  const heads = parts.map((_, part) => orders.slice(count).find((row) => row.part === part));
  const compare = heads.flatMap((head, i) => (head ? ['AB'[i] + '의 ' + head.id + '번'] : [])).join('과 ');
  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(
      () => {
        step(count + 1);
        if (count + 1 === orders.length) play(false);
      },
      count === 1 || count === 6 ? 1800 : 1050,
    );
    return () => window.clearTimeout(timer);
  }, [count, playing]);
  function seek(position: number) {
    play(false);
    step(position);
  }
  return (
    <figure className="ch-plate ch-merge" data-count={count}>
      <div className="ch-title">
        <strong>작은 번호부터 새 파트에 쓰기</strong>
        <span>
          {count} / {orders.length}건
        </span>
      </div>
      <div
        className="ch-deck"
        role="img"
        aria-label={
          '파트 A와 B에서 옮긴 순서. ' +
          (count
            ? orders
                .slice(0, count)
                .map((order) => order.id)
                .join(', ')
            : '아직 없음')
        }
      >
        {['A', 'B'].map((name, i) => (
          <div className="ch-source" data-part={i} key={name}>
            <b>{name}</b>
            {parts[i].map((id) => (
              <div key={id}>{id}</div>
            ))}
          </div>
        ))}
        <div className="ch-destination">
          <b>C</b>
          {orders
            .filter((_, i) => i % 2 === 0)
            .map(({ id }, i) => (
              <div
                className="ch-pair"
                key={id}
                data-hit={i * 2 < count}
                data-next={Math.floor(count / 2) === i}
              >
                {i * 2 < count && <span>첫 키 {id}</span>}
              </div>
            ))}
        </div>
        {orders.map(({ id, part, index }, i) => {
          const placed = i < count;
          const comparing = heads[part]?.id === id;
          const row = placed ? 2 + Math.floor(i / 6) : part;
          return (
            <div
              key={id}
              className="ch-ticket"
              data-part={part}
              data-front={comparing}
              data-last={i === count - 1}
              data-placed={placed}
              style={{
                left: ((placed ? i % 6 : index) * 100) / 6 + '%',
                top: 'calc(var(--ch-h) * ' + row + ' + ' + (placed ? (row === 2 ? 24 : 44) : 0) + 'px)',
              }}
            >
              <Receipt id={id} />
            </div>
          );
        })}
      </div>
      <div className="ch-controls">
        <button
          type="button"
          onClick={() => {
            if (!next) step(0);
            play(!playing);
          }}
        >
          {playing ? '일시 정지' : next ? '병합 재생' : '다시 보기'}
        </button>
        <button type="button" disabled={!count} onClick={() => seek(count - 1)}>
          이전
        </button>
        <button type="button" disabled={!next} onClick={() => seek(count + 1)}>
          다음
        </button>
        <button type="button" disabled={!next} onClick={() => seek(orders.length)}>
          끝으로
        </button>
      </div>
      <input
        type="range"
        aria-label="병합한 주문 수"
        aria-valuetext={count + '건'}
        min={0}
        max={orders.length}
        value={count}
        onChange={(e) => seek(Number(e.target.value))}
      />
      <div className="ch-readout" aria-live={playing ? 'off' : 'polite'}>
        {next ? (
          heads.every(Boolean) ? (
            <>
              {compare} 중 <strong>{next.id}번</strong>을 먼저 씁니다.
            </>
          ) : (
            <>
              한쪽을 다 읽었습니다. 남은 <strong>{next.id}번</strong>을 씁니다.
            </>
          )
        ) : (
          <>
            C의 첫 키는{' '}
            {orders
              .filter((_, i) => i % 2 === 0)
              .map((o) => o.id)
              .join(', ')}
            입니다.
          </>
        )}
      </div>
      <figcaption>
        파란 주문은 A, 초록 주문은 B에서 왔습니다. C의 두 줄은 이어져 있습니다. 병합 순서를 보여 주려고 한
        번에 한 행씩 표시했습니다. 원래 파트는 새 파트가 완성될 때까지 유지됩니다.
      </figcaption>
    </figure>
  );
}

function scan(ids: number[], target: number) {
  return ids.flatMap((first, i) =>
    i % 2
      ? []
      : [
          {
            pair: ids.slice(i, i + 2),
            selected: first <= target && target <= (ids[i + 2] ?? Infinity),
          },
        ],
  );
}

export function ExplainOrders() {
  const [target, change] = useState(36);
  const merged = orders.map((o) => o.id);
  return (
    <figure className="ch-plate ch-plans">
      <div className="ch-title">
        <strong>같은 주문, 두 실행 계획</strong>
        <div className="ch-controls" role="group" aria-label="조회할 주문 번호">
          {[36, 35, 9].map((n) => (
            <button key={n} type="button" aria-pressed={n === target} onClick={() => change(n)}>
              {n}번
            </button>
          ))}
        </div>
      </div>
      <div aria-live="polite">
        {[parts, [merged]].map((source, i) => {
          const groups = source.map((ids) => scan(ids, target));
          const selected = groups.flat().filter((item) => item.selected);
          const remaining = groups.filter((group) => group.some((item) => item.selected)).length;
          return (
            <div key={i} className="ch-plan">
              <div className="ch-title">
                <strong>병합 {i ? '후' : '전'}</strong>
                <span>
                  Parts {remaining}/{source.length} · Granules {selected.length}/{groups.flat().length}
                </span>
              </div>
              {groups.map((group, j) => (
                <div key={j} className="ch-strip">
                  <b>{i ? 'C' : 'AB'[j]}</b>
                  <div className="ch-groups">
                    {group.map(({ pair, selected }) => (
                      <div key={pair[0]} data-hit={selected}>
                        {pair.map((id) => (
                          <span key={id} data-match={id === target}>
                            {id}
                          </span>
                        ))}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
              <div className="ch-total">
                후보 {selected.length * 2}행 · 일치{' '}
                {selected.flatMap((item) => item.pair).filter((id) => id === target).length}행
              </div>
            </div>
          );
        })}
      </div>
      <figcaption>
        테두리가 밝은 쌍은 후보, 배경이 밝은 번호는 일치하는 행입니다. 36번은 위 실습 결과입니다. 다른 번호는
        다음 첫 키와 같을 때 앞 묶음도 남기는 모형으로 계산했습니다.
      </figcaption>
    </figure>
  );
}
