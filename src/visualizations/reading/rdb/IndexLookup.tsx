import { useEffect, useState } from 'react';
import './rdb-reading.css';

const ink = 'var(--ink)';
const mint = 'var(--tone)';
const amber = 'var(--viz-orange)';
const dim = 'var(--soft)';
const orders = [40, 20, 55];

function Tag({ x, y, active }: { x: number; y: number; active: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`} stroke={active ? mint : dim} strokeWidth="1.5" fill="none">
      <path d="M-11 -6H5L11 0 5 6H-11Z" fill={active ? 'var(--tint)' : 'var(--surface)'} />
      <circle cx="4" r="1.3" fill={active ? mint : dim} />
      <path d="M-7 -2h6m-6 4h4" />
    </g>
  );
}

function Leaf({
  keys,
  target,
  opened,
  complete,
}: {
  keys: number[];
  target: number;
  opened: boolean;
  complete: boolean;
}) {
  const missing = opened && complete && !keys.includes(target);
  const color = missing ? amber : opened ? mint : 'var(--viz-wire)';
  return (
    <g>
      <rect x="-68" y="5" width="136" height="62" rx="8" stroke={color} fill="var(--viz-slate)" />
      <rect x="-68" width="136" height="62" rx="8" fill="var(--surface)" stroke={color} strokeWidth="1.5" />
      {keys.map((n, i) => {
        const hit = complete && opened && n === target;
        return (
          <g
            key={n}
            className={hit ? 'rdbr-hit' : undefined}
            transform={`translate(${(i - (keys.length - 1) / 2) * 43} 0)`}
          >
            <rect x="-19" y="5" width="38" height="52" rx="5" fill={hit ? 'var(--tint)' : 'var(--paper)'} />
            <text y="27" fill={hit ? mint : ink} fontSize="18" fontWeight="650">
              {n}
            </text>
            <Tag x={0} y={43} active={hit} />
          </g>
        );
      })}
      {missing && <path d="M0 7V55" stroke={amber} strokeWidth="2.5" strokeDasharray="3 4" />}
    </g>
  );
}

function Tree({ plus, target, step }: { plus: boolean; target: number; step: number }) {
  const stop = !plus && target === 40;
  const complete = step === 2;
  const rootColor = plus ? amber : mint;
  const result = !step
    ? '루트 1장'
    : stop
      ? '루트에서 일치 · 1장'
      : !complete
        ? '리프까지 2장'
        : target === 55
          ? '일치 없음 · 2장'
          : '리프에서 일치 · 2장';
  return (
    <div>
      <div className="rdbr-head">
        <strong>{plus ? 'B+Tree' : 'B-Tree'}</strong>
        <span>{result}</span>
      </div>
      <svg
        viewBox="0 0 320 230"
        textAnchor="middle"
        fill="none"
        strokeLinejoin="round"
        strokeLinecap="round"
        role="img"
        aria-label={`루트 40에는 ${plus ? '경계만' : '행 주소가'} 있습니다. ${result}.`}
      >
        <g transform="translate(99 7)">
          <path d="M0 6Q0 0 6 0H105L122 17V63H0Z" fill="var(--viz-slate)" stroke="var(--viz-wire)" />
          <path d="M0 6Q0 0 6 0H105L122 17V58H0Z" fill="var(--paper)" stroke={rootColor} strokeWidth="1.6" />
          <path d="M105 0V17H122" stroke={rootColor} fill="var(--viz-edge)" />
          <text x="32" y="21" fontSize="14" fill="var(--soft)">
            루트
          </text>
          <text x="32" y="46" fontSize="22" fontWeight="700" fill={target === 40 ? rootColor : ink}>
            40
          </text>
          <path d="M58 9V49" stroke="var(--viz-wire)" />
          {plus ? (
            <path d="M79 22V12H98L93 17 98 22H79V26" stroke={amber} fill="var(--viz-orange-bg)" strokeWidth="1.5" />
          ) : (
            <Tag x={87} y={19} active={stop && step > 0} />
          )}
          <text x="88" y="45" fontSize="14" fill={rootColor}>
            {plus ? '경계' : '행 주소'}
          </text>
        </g>
        {[false, true].map((right) => {
          const x = right ? 246 : 74;
          const start = right ? 192 : 128;
          const opened = step > 0 && !stop && (target > 40 || (target === 40 && plus)) === right;
          const path = `M${start} 70C${start} 103 ${x} 72 ${x} 110V130`;
          const line = opened ? mint : 'var(--viz-wire)';
          return (
            <g key={x}>
              <path d={path} stroke="var(--viz-wire)" strokeWidth="2" />
              {opened && (
                <path d={path} pathLength="1" stroke={mint} strokeWidth="3.5" className="rdbr-trace" />
              )}
              {opened && (
                <circle
                  className="rdbr-cursor"
                  style={{ offsetPath: `path('${path}')` }}
                  r="5"
                  stroke={mint}
                  strokeWidth="2"
                  fill="#fff"
                />
              )}
              <circle cx={start} cy="70" r="4" fill={line} />
              <path d={`M${x - 5} 125l5 6 5-6`} stroke={line} strokeWidth="2" />
              <text x={right ? 282 : 38} y="112" fill={opened ? mint : 'var(--soft)'} fontSize="14">
                {right ? (plus ? '40 이상' : '40 초과') : '40 미만'}
              </text>
              <g transform={`translate(${x} 136)`}>
                <Leaf
                  keys={right ? (plus ? [40, 50, 60] : [50, 60]) : [10, 20, 30]}
                  target={target}
                  opened={opened}
                  complete={complete}
                />
                <text y="88" fontSize="14" fill={opened ? mint : 'var(--soft)'}>
                  리프 {right ? 'B' : 'A'}
                </text>
              </g>
            </g>
          );
        })}
        {plus && <path d="M147 167H173M168 162L173 167L168 172" stroke={dim} strokeWidth="1.8" />}
      </svg>
    </div>
  );
}

export default function IndexLookup() {
  const [target, setTarget] = useState(40);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(
      () => {
        setStep(step + 1);
        if (step === 1) setPlaying(false);
      },
      step ? 1650 : 1150,
    );
    return () => window.clearTimeout(timer);
  }, [playing, step]);
  function seek(i: number) {
    setPlaying(false);
    setStep(i);
  }
  const captions = [
    target === 40
      ? '두 루트 모두 키 40을 저장하지만 행 주소는 B-Tree의 루트에만 있습니다.'
      : `${target}번은 40보다 ${target < 40 ? '작습니다' : '큽니다'}. ${target < 40 ? '왼쪽' : '오른쪽'} 리프를 선택합니다.`,
    target === 40
      ? 'B-Tree는 루트에서 탐색을 마칩니다. B+Tree는 경계 키 40을 따라 리프 B를 읽습니다.'
      : `두 트리 모두 리프 ${target < 40 ? 'A' : 'B'}를 열었습니다. 정렬된 번호 사이에서 ${target}번을 찾습니다.`,
    target === 55
      ? '50 바로 다음이 60입니다. 55가 들어갈 자리가 비었으니 다른 페이지를 열 필요가 없습니다.'
      : target === 40
        ? '40번의 행 주소는 B-Tree에서는 루트에, B+Tree에서는 리프 B에 있습니다.'
        : '두 트리 모두 리프 A의 가운데 칸에 20번의 행 주소가 있습니다.',
  ];
  return (
    <figure
      id="figure"
      className="rdbr rdbr-lookup"
      aria-label="주문 번호로 두 트리 탐색하기"
      data-order={target}
      data-step={step}
    >
      <div className="rdbr-bar">
        <div role="group" aria-label="찾을 주문" className="rdbr-switch">
          {orders.map((n) => (
            <button
              type="button"
              key={n}
              aria-pressed={target === n}
              onClick={() => {
                setTarget(n);
                seek(0);
              }}
            >
              {n}번
            </button>
          ))}
        </div>
        <button
          type="button"
          className="rdbr-play"
          onClick={() => {
            if (step === 2) setStep(0);
            setPlaying(!playing);
          }}
        >
          <svg aria-hidden="true" width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
            <path d={playing ? 'M3 2H7V14H3ZM10 2H14V14H10Z' : 'M3 1L15 8 3 15Z'} />
          </svg>
          {playing ? '일시 정지' : step === 2 ? '다시 보기' : '탐색 재생'}
        </button>
      </div>
      <div className="rdbr-pair">
        <Tree plus={false} target={target} step={step} />
        <Tree plus target={target} step={step} />
      </div>
      <div role="group" className="rdbr-switch rdbr-steps" aria-label="탐색 단계">
        {['루트 비교', '경로 확인', '탐색 결과'].map((label, i) => (
          <button type="button" key={i} aria-pressed={step === i} onClick={() => seek(i)}>
            {label}
          </button>
        ))}
      </div>
      <figcaption aria-live="polite">{captions[step]}</figcaption>
    </figure>
  );
}
