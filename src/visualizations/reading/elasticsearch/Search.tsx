import { useId, useState } from 'react';
import './search.css';

const titles = ['밤 바다 밤', '밤 산', '낮 바다', '낮 산'];
const night = 'var(--viz-violet)';
const sea = 'var(--viz-green)';

function Cover({ id, width }: { id: number; width: number }) {
  const sky = useId().replace(/:/g, '');
  const day = id === 3;
  return (
    <svg x={-width / 2} width={width} height="84" viewBox="0 0 184 84" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id={sky} x2="0" y2="1">
          <stop stopColor={day ? '#518ec3' : '#1a2257'} />
          <stop offset="1" stopColor={day ? '#ffde9d' : '#a787db'} />
        </linearGradient>
      </defs>
      <path d="M0 0H184V84H0Z" fill={`url(#${sky})`} />
      {day ? (
        <g fill="#fff2c6">
          <circle cx="108" cy="30" r="14" />
          <path
            d="M31 28h48a9 9 0 0 0-12-6 12 12 0 0 0-22-1 10 10 0 0 0-14 7M125 18h39a7 7 0 0 0-10-5 10 10 0 0 0-18 1 9 9 0 0 0-11 4"
            opacity=".75"
          />
        </g>
      ) : (
        <g fill="#fff2c6">
          <path d="M76 9a14 14 0 1 0 16 18A16 16 0 0 1 76 9" />
          <path d="M104 12l1 4 4 1-4 1-1 4-1-4-4-1 4-1ZM47 21l1 3 3 1-3 1-1 3-1-3-3-1 3-1Z" />
          {Array.from({ length: 21 }, (_, i) => (
            <circle key={i} cx={(i * 29) % 183} cy={5 + ((i * 17) % 34)} r={i % 2 ? 0.7 : 1} />
          ))}
        </g>
      )}
      {id === 2 ? (
        <>
          <path d="M0 60L24 34 41 51 65 40 84 52 115 21 154 52 184 36V84H0Z" fill="#453e79" />
          <path d="M84 52L115 21 110 39 116 37 124 54ZM0 60L24 34 20 56Z" fill="#9288cb" />
          <path d="M101 35L115 21 132 35 117 30 115 34 111 31Z" fill="#dddafa" />
          <path d="M0 49L34 65 68 48 114 70 153 47 184 54V84H0Z" fill="#282852" />
          <path d="M0 70Q72 86 120 64T184 68V84H0Z" fill="#141b35" />
          {[19, 39, 53, 120, 130, 153, 171].map((x, i) => (
            <path
              key={x}
              transform={`translate(${x} ${i < 3 ? 57 : 46})`}
              d="M0 0l-6 12h3l-6 10h18L3 12h3Z"
              fill="#141b35"
            />
          ))}
        </>
      ) : (
        <>
          <path
            d="M0 54L17 42 44 50 48 48 64 54H119L141 43 184 51V57H0Z"
            fill={day ? '#617897' : '#313469'}
          />
          <path d="M0 54H184V84H0Z" fill={day ? '#25849e' : '#203766'} />
          <g
            stroke={day ? '#ffe7a0' : '#dbc5fb'}
            strokeWidth="2"
            transform={`translate(${day ? 109 : 77} 57)`}
          >
            <path d="M-10 0h19M-5 4H5M-14 8H3M6 8h8M-7 13H9M-17 18H2M7 18h9M-9 23H6" />
          </g>
          <path
            d="M8 64h17m5 0h11m80 6h17m-87 4h9m81-12h30M13 80h37M142 80h26"
            stroke="#85d3e9"
            opacity=".75"
            strokeWidth="2"
          />
          <g transform={`translate(${day ? 70 : 111} 61)`}>
            <path d="M-11 0h23L7 5H-6Z" fill="#171f3a" />
            <path d="M0-3H-9L0-21ZM2-3h8L2-17Z" fill="#fff5e7" />
          </g>
        </>
      )}
    </svg>
  );
}

type SearchState = { terms: string[]; hits: number[]; compact: boolean };

function Connections({ terms, hits, compact }: SearchState) {
  const width = compact ? 306 : 608;
  const card = compact ? 94 : 182;
  const sources = [width * 0.25, width * 0.75];
  const order = [2, 1, 3];
  return (
    <svg
      className={compact ? 'esr-small' : 'esr-wide'}
      aria-hidden="true"
      textAnchor="middle"
      viewBox={`0 0 ${width} 248`}
    >
      {terms.map((word, i) => {
        const x = sources[i];
        const color = i ? sea : night;
        const exists = titles.some((t) => t.split(' ').includes(word));
        return (
          <g key={word}>
            <rect
              x={x - 45}
              y="2"
              width="90"
              height="37"
              rx="18.5"
              fill={color}
              fillOpacity=".09"
              stroke={color}
            />
            <text x={x} y="26" fill={color} fontWeight="700" fontSize="17">
              {word}
            </text>
            {!exists && (
              <text x={x} y="67" fontSize="14" fill="var(--viz-orange)">
                일치 없음
              </text>
            )}
            {order.map((id, j) => {
              if (!titles[id - 1].split(' ').includes(word)) return null;
              const to = (width * (j + 0.5)) / 3 + (j === 1 ? (i ? 14 : -14) : 0);
              const path = `M${x} 40C${x} 74 ${to} 63 ${to} 101`;
              return (
                <g key={id} stroke={color} fill="none" opacity={hits.includes(id) ? 1 : 0.44}>
                  <path d={path} opacity=".34" strokeWidth="2" />
                  <path d={path} pathLength="100" className="esr-trace" strokeWidth="2.5" />
                  <circle cx={to} cy="101" r="3.5" fill={color} />
                </g>
              );
            })}
          </g>
        );
      })}
      {order.map((id, i) => {
        const hit = hits.includes(id);
        return (
          <g key={id} transform={`translate(${(width * (i + 0.5)) / 3} 107)`}>
            <g className={hit ? 'esr-hit' : 'esr-miss'}>
              <rect
                x={-card / 2}
                width={card}
                height="136"
                rx="9"
                fill="var(--paper)"
                stroke={hit ? 'var(--viz-wire)' : 'var(--viz-edge)'}
              />
              <Cover id={id} width={card} />
            </g>
            <text y="104" fontSize={compact ? 15 : 17} fontWeight="650" fill={hit ? 'var(--ink)' : 'var(--soft)'}>
              {titles[id - 1]}
            </text>
            <text y="125" fontSize="13" fill={hit ? 'var(--viz-green)' : 'var(--viz-orange)'}>
              D{id} · {hit ? '일치' : '제외'}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export default function Search() {
  const [suffix, setSuffix] = useState(false);
  const [both, setBoth] = useState(false);
  const [run, setRun] = useState(0);
  const terms = ['밤', suffix ? '바다가' : '바다'];
  const hits = titles.flatMap((title, i) => {
    const matches = terms.map((word) => title.split(' ').includes(word));
    return (both ? matches.every(Boolean) : matches.some(Boolean)) ? [i + 1] : [];
  });
  return (
    <figure className="esr esr-search" aria-label="검색어와 제목의 연결">
      <div className="esr-head">
        <strong>제목 검색</strong>
        <button type="button" className="esr-replay" onClick={() => setRun(run + 1)}>
          연결 다시 보기
        </button>
      </div>
      <div className="esr-controls">
        <div role="group" aria-label="검색어">
          {['밤 바다', '밤 바다가'].map((label, i) => (
            <button
              key={label}
              type="button"
              aria-pressed={suffix === !!i}
              onClick={() => {
                setSuffix(!!i);
                setRun(run + 1);
              }}
            >
              {label}
            </button>
          ))}
        </div>
        <div role="group" aria-label="검색 조건">
          {['OR', 'AND'].map((label, i) => (
            <button
              key={label}
              type="button"
              aria-pressed={both === !!i}
              onClick={() => {
                setBoth(!!i);
                setRun(run + 1);
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <div key={run} className={run ? 'esr-play' : ''}>
        <Connections terms={terms} hits={hits} compact={false} />
        <Connections terms={terms} hits={hits} compact />
      </div>
      <div className="esr-feedback" role="status">
        <strong>검색 결과 {hits.length}편</strong>
        <span>
          {hits.map((id) => titles[id - 1]).join(' · ') || '두 단어가 함께 들어간 제목이 없습니다.'}
        </span>
      </div>
      <figcaption>
        공백으로 나눈 단어가 {both ? '모두 일치해야' : '하나만 일치해도'} 검색됩니다. 선은 일치한 단어를,
        표지는 글을 나타냅니다. 순위는 생략했습니다.
      </figcaption>
    </figure>
  );
}
