import { useState, useId, useEffect } from 'react';
import './stack.css';

const stages = [
  {
    label: '처음',
    upper: 'empty',
    merged: 'blue',
    file: 'blue',
    note: 'A의 쓰기 층이 비어 있습니다. A와 B 모두 이미지에서 같은 blue를 읽습니다.',
  },
  {
    label: '첫 쓰기',
    upper: 'green',
    merged: 'green',
    file: 'green',
    note: 'A의 쓰기 층에 green이 생깁니다. 바로 아래의 blue는 B가 계속 읽을 수 있습니다.',
  },
  {
    label: '삭제',
    upper: 'hidden',
    merged: 'missing',
    file: '파일 없음',
    note: 'A에 남은 삭제 표시(whiteout)에서 탐색이 끝납니다. 아래에 blue가 있어도 A에서는 보이지 않습니다.',
  },
] as const;

// Orthographic projection of a square plate. A unit of height moves a point straight up the screen.
const top = 'M12 0 155 -43 298 0 155 43Z';
function Sheet({ color, fill }: { color: string; fill: string }) {
  return (
    <g strokeLinejoin="round" stroke={color} strokeWidth="1.2">
      <path d="M12 0v9l143 43 143-43V0" fill="var(--paper)" />
      <path d="M12 0v9l143 43v-9Z" fill={color} fillOpacity=".25" />
      <path d={top} fill={fill} />
    </g>
  );
}

function File({ kind }: { kind: 'blue' | 'green' | 'hidden' | 'empty' | 'missing' }) {
  const empty = kind === 'empty',
    hidden = kind === 'hidden' || kind === 'missing';
  const color = {
    blue: 'var(--viz-blue)',
    green: 'var(--viz-green)',
    hidden: 'var(--viz-red)',
    empty: 'var(--viz-text)',
    missing: 'var(--viz-red)',
  }[kind];
  return (
    <g
      transform="translate(117 0)"
      stroke={color}
      strokeWidth="2"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <ellipse cx="0" cy="10" rx="29" ry="7" fill="#7e8dbd" opacity=".48" stroke="none" />
      <path d="M-16 8v-44H5l12 12V8Z" fill="var(--paper)" strokeDasharray={empty ? '4 5' : undefined} />
      {!empty && <path d="M5 -36v12h12" fill={color} fillOpacity=".35" />}
      {!empty &&
        (hidden ? (
          <path d="M-6 -15 6 -3M6 -15 -6 -3" strokeWidth="3" />
        ) : (
          <path d="M-8 -15H8M-8 -8H8M-8 -1H1" strokeWidth="2.6" />
        ))}
      <text x="28" y="-3" stroke="none" fill={color} fontSize="20" fontWeight="700">
        {empty ? '비어 있음' : kind === 'missing' ? '파일 없음' : hidden ? 'whiteout' : kind}
      </text>
    </g>
  );
}

export default function LayerStack() {
  const id = useId().replaceAll(':', '');
  const [stage, setStage] = useState(0);
  const [open, setOpen] = useState(true);
  const { file, note, upper, merged } = stages[stage];
  const tone = ['var(--viz-blue)', 'var(--viz-green)', 'var(--viz-red)'][stage];
  function select(i: number) {
    setOpen(true);
    setStage(i);
  }
  return (
    <figure id="figure" className="ls-stack" data-step={stage} data-expanded={open}>
      <div className="ls-head">
        <strong>/app/color</strong>
        <button onClick={() => setOpen(!open)} aria-expanded={open} aria-controls={id}>
          <svg
            width="20"
            height="20"
            viewBox="0 0 20 20"
            aria-hidden="true"
            stroke="currentColor"
            fill="none"
            strokeWidth="1.5"
            strokeLinejoin="round"
          >
            <path d="m1 6 9-4 9 4-9 4ZM1 10l9 4 9-4M1 14l9 4 9-4" />
          </svg>
          {open ? '층 포개기' : '층 펼치기'}
        </button>
      </div>
      <div className="ls-main">
        <svg
          className="ls-scene"
          viewBox="0 0 424 366"
          id={id}
          role="img"
          aria-label={`기본 이미지 8층 위에 blue를 담은 이미지 층이 한 장 있고 맨 위 A의 쓰기 층에는 ${['파일이 없습니다', 'green이 있습니다', '삭제 표시가 있습니다'][stage]}.`}
        >
          <defs>
            <linearGradient id={id + 'glass'} x2="1" y2="0.7">
              <stop stopColor="var(--viz-blue-bg)" />
              <stop offset="1" stopColor="var(--viz-blue-depth)" />
            </linearGradient>
            <linearGradient id={id + 'lid'} x2="1" y2="0.8">
              <stop stopColor="var(--viz-blue-bg)" />
              <stop offset="1" stopColor={tone} stopOpacity=".28" />
            </linearGradient>
            <pattern width="14" height="14" patternUnits="userSpaceOnUse" id={id + 'dots'}>
              <circle cx="7" cy="7" r="1" fill="var(--viz-blue)" opacity=".14" />
            </pattern>
          </defs>
          <g fontSize="18" fontWeight="600" fill="var(--soft)">
            <g className="ls-base">
              <path d={top} transform="translate(0 68)" fill="#d8dffc" opacity=".6" />
              {Array.from({ length: 8 }, (_, i) => (
                <g key={i} transform={`translate(0 ${(7 - i) * 8})`}>
                  <Sheet fill="var(--surface)" color="var(--viz-wire)" />
                </g>
              ))}
              <path d={top} fill={`url(#${id}dots)`} />
              <g
                transform="matrix(1 .3 -1 .3 155 -28)"
                stroke="var(--viz-wire)"
                strokeWidth="3"
                fill="none"
                strokeLinejoin="round"
              >
                <path d="M4 19h28l12-12h40v62H4z" fill="var(--viz-edge)" />
                <path d="M4 69 16 29h80L84 69Z" fill="var(--viz-slate)" />
              </g>
              <path
                d={open ? 'M304 0h6v65h-6' : 'M304 -12h6v77h-6'}
                stroke="var(--viz-wire)"
                strokeWidth="1.6"
                fill="none"
              />
              <text className="ls-detail" x="321" y="29">
                기본 이미지
              </text>
              <text x="321" y={open ? 52 : 18} fill="var(--soft)">
                {open ? '8개 층' : '9개 층'}
              </text>
            </g>
            <path
              className="ls-guides"
              strokeDasharray="4 5"
              stroke="var(--viz-blue)"
              d="M12 65v181M298 65v181M155 108v181"
            />
            <g className="ls-image">
              <Sheet fill={`url(#${id}glass)`} color="var(--viz-blue)" />
              <path d="M298 6h18" stroke="var(--viz-blue)" />
              <text x="321" y="12" fill="var(--viz-blue)">
                {open ? 'RUN' : '이미지'}
              </text>
              <text className="ls-detail" x="321" y="36">
                추가한 층
              </text>
              <g className="ls-detail">
                <File kind="blue" />
              </g>
            </g>
            <g className="ls-upper">
              <path d={top} fill="var(--surface)" />
              <Sheet fill={`url(#${id}lid)`} color={tone} />
              <path d="M298 0h11l10 -22h9" stroke={tone} fill="none" />
              <text x="330" y="-17" fill={tone}>
                {open ? 'A 전용' : 'A의 결과'}
              </text>
              <text className="ls-detail" x="321" y="16">
                쓰기 층
              </text>
            </g>
            <g key={stage} className={stage === 1 ? 'ls-upper ls-lift' : 'ls-upper'}>
              <File kind={open ? upper : merged} />
            </g>
          </g>
        </svg>
        <div className="ls-result">
          <div>
            컨테이너에서 읽은 값 <span>merged</span>
          </div>
          <div>
            <b>A</b>
            <strong style={{ color: tone }}>{file}</strong>
          </div>
          <div>
            <b>B</b>
            <strong>blue</strong>
          </div>
        </div>
      </div>
      <div className="ls-controls" role="group" aria-label="A에서 실행한 작업">
        {stages.map(({ label }, i) => (
          <button key={label} aria-pressed={stage === i} onClick={() => select(i)}>
            {label}
          </button>
        ))}
      </div>
      <figcaption aria-live="polite">{note}</figcaption>
    </figure>
  );
}

const buildSteps = [
  ['FROM', 'nginx:1.30.6-alpine', '기본 이미지에 이미 들어 있는 여덟 층에서 출발합니다.'],
  [
    'RUN',
    '/app/color',
    'blue를 쓴 파일이 새 층에 들어갑니다. 이미지의 파일 시스템 레이어는 아홉 개가 됩니다.',
  ],
  [
    'ENTRYPOINT',
    '["sleep", "3600"]',
    '컨테이너를 시작할 때 실행할 명령을 이미지 설정에 기록합니다. 파일은 그대로입니다.',
  ],
  ['CMD', '[]', '기본 인수 목록을 비웁니다. 실행 설정만 바뀌어 층수는 여전히 아홉입니다.'],
];
export function ImageBuild() {
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [run, restart] = useState(0);
  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => {
      if (step === buildSteps.length - 2) setPlaying(false);
      setStep(step + 1);
    }, 1900);
    return () => window.clearTimeout(timer);
  }, [playing, step]);
  function toggle() {
    if (!playing && (step === 3 || !run)) {
      restart(run + 1);
      setStep(0);
    }
    setPlaying(!playing);
  }
  const count = step === 0 ? 8 : 9;
  return (
    <figure className="ls-stack ls-build" data-step={step} data-playing={playing}>
      <div className="ls-head">
        <strong>RootFS.Layers · {count}개</strong>
        <button onClick={toggle}>
          {playing ? '일시 정지' : step === 3 ? '다시 재생' : run ? '이어서 재생' : '적층 재생'}
        </button>
      </div>
      <div className="ls-demo">
        <svg
          viewBox="0 0 310 218"
          key={run}
          className={run ? 'ls-run' : ''}
          aria-label={`기본 8개 층${step ? ' 위에 /app/color 파일이 든 한 층을 추가했습니다.' : ''}`}
          role="img"
        >
          <path d={top} transform="translate(0 165)" fill="#e6e9f9" />
          {Array.from({ length: count }, (_, i) => (
            <g key={i} transform={`translate(0 ${152 - 12 * i})`}>
              <g
                className={i === 8 ? 'ls-drop ls-added' : 'ls-drop'}
                style={{ animationDelay: i === 8 ? '0s' : i * 0.13 + 's' }}
              >
                <Sheet fill={i === 8 ? 'var(--viz-blue-depth)' : 'var(--surface)'} color={i === 8 ? 'var(--viz-blue)' : 'var(--viz-wire)'} />
                {i === 8 && <File kind="blue" />}
              </g>
            </g>
          ))}
        </svg>
        <div className="ls-lines" role="group" aria-label="도커파일 지시어">
          {buildSteps.map(([name, val], i) => (
            <button
              key={name}
              aria-pressed={i === step}
              onClick={() => {
                setPlaying(false);
                setStep(i);
                restart(0);
              }}
            >
              <b>{name}</b>
              <span>{val}</span>
            </button>
          ))}
        </div>
      </div>
      <figcaption aria-live="polite">{buildSteps[step][2]}</figcaption>
    </figure>
  );
}
