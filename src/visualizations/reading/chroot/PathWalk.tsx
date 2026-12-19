import { useEffect, useState } from 'react';
import './chroot.css';

const cases = [
  {
    label: '절대 경로',
    command: 'cat /etc/banner',
    start: '경로가 /로 시작하므로 바깥 루트에서 출발합니다.',
  },
  {
    label: '상대 경로',
    command: 'cat etc/banner',
    start: '맨 앞에 /가 없으니 현재 작업 디렉터리인 /srv/box에서 시작합니다.',
  },
  {
    label: 'chroot 후',
    command: 'cat /etc/banner',
    start: '이 프로세스의 /는 바깥에서 본 /srv/box입니다.',
  },
];

function Folder({ label }: { label: string }) {
  return (
    <g stroke="currentColor" strokeWidth="1.6">
      <path d="M-23 13v-27q0-4 4-4h13l6 6h17q4 0 4 4v21Z" fill="var(--paper)" />
      <path d="M-20 -8h40l-2 10h-38Z" fill="var(--soft)" />
      <path d="M-23 14l4-18q.5-2 3-2h37q4 0 3 4l-4 16q-.5 2-4 2h-36q-3 0-3-2Z" fill="var(--viz-slate)" />
      <path
        d="M-23 14l4-18q.5-2 3-2h37q4 0 3 4l-4 16q-.5 2-4 2h-36q-3 0-3-2Z"
        fill="currentColor"
        fillOpacity=".22"
        stroke="none"
      />
      <path d="M-14 9h10" strokeWidth="2.5" />
      <text y="37" stroke="none" fill="currentColor">
        {label}
      </text>
    </g>
  );
}

function Tree({ mode, step, compact }: { mode: number; step: number; compact: boolean }) {
  const width = compact ? 306 : 584;
  const x = compact ? 50 : 84;
  const middle = width / 2;
  const end = width - x;
  return (
    <svg
      viewBox={`0 0 ${width} 238`}
      className={compact ? 'cr-small' : 'cr-wide'}
      aria-hidden="true"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      textAnchor="middle"
      fontSize="16"
      fontWeight="600"
    >
      <path
        d={`M${x - 24} 60 h-8 q-9 0-9 9v93 q0 9 9 9h8`}
        stroke="var(--viz-wire)"
        strokeDasharray="3 5"
        strokeWidth="1.7"
      />
      {[false, true].map((inner) => {
        const current = inner === (mode !== 0);
        const label = inner ? '/srv/box' : '/';
        const start = inner && mode === 1 ? '현재 위치' : '루트';
        const file = inner ? 'BOX' : 'HOST';
        return (
          <g key={label} transform={`translate(0 ${inner ? 171 : 60})`}>
            {inner && (
              <rect
                x={x - 35}
                y="-50"
                width={width - x + 31}
                height="104"
                rx="16"
                stroke={mode === 2 ? 'var(--tone)' : 'var(--viz-edge)'}
                fill={mode === 2 ? 'var(--tone)' : 'var(--viz-blue)'}
                fillOpacity=".04"
              />
            )}
            {current && (
              <g transform={`translate(${x} -35)`} fill="var(--tone)">
                <rect x="-34" y="-11" width="68" height="22" rx="11" fillOpacity=".15" />
                <text y="5" fontSize="14">
                  {start}
                </text>
              </g>
            )}
            {[x, middle].map((at, i) => {
              const d = `M${at + 25} 0H${i ? end - 19 : middle - 25}`;
              return (
                <g key={i}>
                  <path d={d} stroke="var(--viz-edge)" strokeWidth="1.7" />
                  {current && step > i && (
                    <g stroke="var(--tone)">
                      <path
                        d={d}
                        pathLength={1}
                        className={step === i + 1 ? 'cr-ink' : undefined}
                        strokeWidth="2.5"
                      />
                      {step === i + 1 && <path d={d} pathLength={1} className="cr-dot" strokeWidth="8" />}
                    </g>
                  )}
                  <g
                    transform={`translate(${at} 0)`}
                    color={current && step >= i ? 'var(--tone)' : 'var(--soft)'}
                  >
                    <Folder label={i ? 'etc' : label} />
                  </g>
                </g>
              );
            })}
            <g
              transform={`translate(${end} 0)`}
              color={current && step === 2 ? 'var(--tone)' : 'var(--soft)'}
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <path d="M-18 -21h24l12 12v29h-36Z" fill="currentColor" fillOpacity=".1" />
              <path d="M6 -21v12h12M-11 -12h9M-11 -6h9" />
              <text y="37" fill="currentColor" stroke="none">
                banner
              </text>
              <rect x="-24" y="0" width="48" height="20" rx="4" fill="var(--surface)" />
              <text y="15" fill="currentColor" stroke="none" fontSize="14">
                {file}
              </text>
            </g>
          </g>
        );
      })}
    </svg>
  );
}

export default function PathWalk() {
  const [mode, setMode] = useState(0);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const active = cases[mode];
  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => {
      setStep(step + 1);
      if (step === 1) setPlaying(false);
    }, 1400);
    return () => window.clearTimeout(timer);
  }, [step, playing, mode]);
  const base = mode ? '/srv/box' : '';
  const note = [
    active.start,
    `바깥에서 본 ${base}/etc 디렉터리로 들어갑니다.`,
    `${base}/etc/banner를 읽으면 ${mode ? 'BOX' : 'HOST'}가 나옵니다.`,
  ];
  return (
    <figure className="cr-figure cr-walk" aria-label="경로를 따라 인사말 읽기">
      <div className="cr-choices" role="group" aria-label="경로 선택">
        {cases.map(({ label }, i) => (
          <button
            key={label}
            type="button"
            aria-pressed={mode === i}
            onClick={() => {
              setMode(i);
              setStep(0);
              setPlaying(false);
            }}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="cr-terminal">
        <span>{mode === 2 ? '새 루트' : 'cd /srv/box'}</span>
        <b>{active.command}</b>
      </div>
      <Tree mode={mode} step={step} compact={false} />
      <Tree mode={mode} step={step} compact />
      <div className="cr-controls">
        <button
          type="button"
          onClick={() => {
            if (step === 2) setStep(0);
            setPlaying(!playing);
          }}
        >
          <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true">
            <path d={playing ? 'M1 1h4v10H1zM7 1h4v10H7z' : 'M2 1L11 6L2 11Z'} />
          </svg>
          {playing ? '일시 정지' : step === 2 ? '다시 보기' : '경로 추적'}
        </button>
        <div className="cr-choices" role="group" aria-label="단계 선택">
          {['시작', 'etc', 'banner'].map((label, i) => (
            <button
              type="button"
              key={i}
              aria-pressed={step === i}
              onClick={() => {
                setStep(i);
                setPlaying(false);
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <figcaption aria-live="polite">{note[step]}</figcaption>
    </figure>
  );
}
