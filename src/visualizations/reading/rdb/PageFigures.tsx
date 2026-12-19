import { useState } from 'react';
import './rdb-reading.css';

const pages = [
  { id: 1, prev: 0, next: 2 },
  { id: 2, prev: 1, next: 4 },
  { id: 3, prev: 0, next: 0 },
  { id: 4, prev: 2, next: 5 },
];

export function PageMap() {
  const [tree, setTree] = useState(true);
  const [back, setBack] = useState(false);
  const link = tree
    ? back
      ? 'M280 145H220'
      : 'M220 145H280'
    : back
      ? 'M320 110V93Q320 77 304 77H149Q133 77 133 93V110'
      : 'M133 110V93Q133 77 149 77H304Q320 77 320 93V110';
  return (
    <figure
      className="rdbr rdbr-map"
      aria-label="orders_id의 첫 네 페이지"
      data-layout={tree ? 'tree' : 'file'}
    >
      <div className="rdbr-bar">
        <div role="group" className="rdbr-switch" aria-label="페이지 배치">
          <button type="button" aria-pressed={!tree} onClick={() => setTree(false)}>
            번호순
          </button>
          <button type="button" aria-pressed={tree} onClick={() => setTree(true)}>
            트리
          </button>
        </div>
        <div role="group" className="rdbr-switch" aria-label="리프 탐색 방향">
          <button type="button" aria-pressed={!back} onClick={() => setBack(false)}>
            정방향
          </button>
          <button type="button" aria-pressed={back} onClick={() => setBack(true)}>
            역방향
          </button>
        </div>
      </div>
      <svg
        viewBox="0 0 360 210"
        textAnchor="middle"
        fill="none"
        strokeWidth="1.6"
        strokeLinejoin="round"
        strokeLinecap="round"
        role="img"
        aria-label="3번은 루트입니다. 리프의 연결 순서는 1번, 2번, 4번입니다."
      >
        <g className="rdbr-wires" key={String(tree)}>
          {tree ? (
            <path
              d="M166 64V72Q166 83 155 83H51Q40 83 40 94V111 M180 64V111 M194 64V72Q194 83 205 83H309Q320 83 320 94V111"
              stroke="var(--viz-wire)"
            />
          ) : (
            <text x="180" y="40" fontSize="16" fill="var(--soft)">
              페이지 번호가 하나씩 늘어납니다
            </text>
          )}
          <path
            d={
              tree
                ? 'M80 145H139M85 140L80 145L85 150M134 140L139 145L134 150'
                : 'M79 145H99M84 140L79 145L84 150M94 140L99 145L94 150'
            }
            stroke="var(--soft)"
          />
          <path
            d={link}
            pathLength="1"
            className="rdbr-trace"
            key={link}
            stroke="var(--tone)"
            strokeWidth="3"
          />
          <path
            d={
              tree
                ? back
                  ? 'M226 139L220 145L226 151'
                  : 'M274 139L280 145L274 151'
                : back
                  ? 'M127 104L133 110L139 104'
                  : 'M314 104L320 110L326 104'
            }
            stroke="var(--tone)"
            strokeWidth="2.8"
          />
        </g>
        {pages.map(({ id, prev, next }, i) => {
          const root = id === 3;
          const color = root ? 'var(--viz-orange)' : id === 1 ? 'var(--soft)' : 'var(--tone)';
          const x = tree ? [40, 180, 180, 320][i] : [40, 133, 227, 320][i];
          const y = tree && root ? 4 : 115;
          return (
            <g key={id} className="rdbr-page" style={{ transform: `translate(${x}px, ${y}px)` }}>
              <rect x="-35" y="5" rx="7" width="70" height="56" stroke={color} fill="var(--viz-slate)" />
              <rect
                x="-35"
                rx="7"
                width="70"
                height="56"
                stroke={color}
                fill={root ? 'var(--viz-orange-bg)' : id === 1 ? 'var(--surface)' : 'var(--tint)'}
              />
              <path d="M-25 31H25M-24 39H-10M-24 46H-14M-5 39H24M-5 46H18" stroke={color} opacity=".62" />
              <text y="23" fill={color} fontSize="16" fontWeight="650">
                {root ? '루트' : '리프'} {id}
              </text>
              {!root && (
                <text y="85" fill={color} fontSize="15">
                  {back ? `이전 ${prev}` : `다음 ${next}`}
                </text>
              )}
            </g>
          );
        })}
      </svg>
      <figcaption aria-live="polite">
        {back
          ? '4번의 btpo_prev 값은 2입니다. 거꾸로 읽으면 2번으로 갑니다.'
          : '2번의 btpo_next 값은 4입니다. 3번은 루트라서 리프를 따라갈 때 들르지 않습니다.'}{' '}
        루트의 자식 중 리프 세 장만 그렸습니다.
      </figcaption>
    </figure>
  );
}

export function Boundary() {
  return (
    <figure className="rdbr" aria-label="365번부터 368번까지의 리프 위치">
      <div className="rdbr-strip">
        {[
          [364, 365, 366],
          [367, 368, 369],
        ].map((values, i) => (
          <div key={i}>
            <strong>리프 {i + 1}</strong>
            <div className="rdbr-keys">
              {values.map((n) => (
                <span key={n} data-hit={n >= 365 && n <= 368}>
                  {n}
                </span>
              ))}
            </div>
          </div>
        ))}
        <svg viewBox="0 0 24 18" aria-hidden="true" stroke="var(--tone)" strokeWidth="2" fill="none">
          <path d="M0 9H22M15 2L22 9L15 16" />
        </svg>
      </div>
      <figcaption>1번의 마지막 세 키와 2번의 첫 세 키입니다. 366과 367 사이에서 리프가 바뀝니다.</figcaption>
    </figure>
  );
}

export function CompoundKeys() {
  return (
    <figure className="rdbr rdbr-compound" aria-label="복합 키의 선두 열에 따른 구간 비교">
      {['a', 'b'].map((column) => (
        <div key={column}>
          <div className="rdbr-head">
            <strong>{column} = 2</strong>
            <span>{column === 'a' ? '한 구간' : '세 구간'}</span>
          </div>
          <div className="rdbr-keys">
            {[1, 2, 3].flatMap((a) =>
              [1, 2, 3].map((b) => (
                <span key={a * 10 + b} data-hit={(column === 'a' ? a : b) === 2}>
                  {a},{b}
                </span>
              )),
            )}
          </div>
        </div>
      ))}
      <figcaption>
        한 칸이 키 한 쌍입니다. 결과는 둘 다 세 건이지만 b가 2인 칸 사이에는 다른 키가 끼어 있습니다.
      </figcaption>
    </figure>
  );
}
