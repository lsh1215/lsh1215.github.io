import PlaybackSpeed from '../../PlaybackSpeed';
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import {
  both,
  broken,
  empty,
  estimate,
  first,
  positions,
  probe,
  width,
  write,
  type Product,
} from './model';
import './bloom.css';

type Scene = {
  label: string;
  id: Product;
  before: number[];
  action: '추가' | '조회' | '강제 삭제' | '재구축';
  note: string;
};

const basics: Scene[] = [
  {
    label: 'A 추가',
    id: 'A',
    before: empty,
    action: '추가',
    note: '빈 배열에서 1번, 5번, 9번을 차례로 켭니다.',
  },
  {
    label: 'B 추가',
    id: 'B',
    before: first,
    action: '추가',
    note: 'A가 켠 5번은 그대로 1입니다. 새로 켜지는 칸은 3번과 10번뿐입니다.',
  },
  {
    label: 'A 조회',
    id: 'A',
    before: both,
    action: '조회',
    note: 'A를 넣을 때와 같은 세 칸을 읽습니다. 실제로 A가 있는지는 원본에서 확인합니다.',
  },
  {
    label: 'C 조회',
    id: 'C',
    before: both,
    action: '조회',
    note: '7번이 0입니다. C를 넣었다면 반드시 켜졌을 칸이므로 여기서 조회를 끝냅니다.',
  },
  {
    label: 'D 조회',
    id: 'D',
    before: both,
    action: '조회',
    note: '3번은 B가, 5번은 둘 다, 9번은 A가 켰습니다. D를 넣지 않아도 세 칸이 모두 1입니다.',
  },
];

const removal: Scene[] = [
  {
    label: 'A 비트 끄기',
    id: 'A',
    before: both,
    action: '강제 삭제',
    note: 'A의 세 칸을 강제로 끄면 B도 쓰는 5번까지 꺼집니다. 실제 Redis 명령에는 없는 동작입니다.',
  },
  {
    label: 'B 조회',
    id: 'B',
    before: broken,
    action: '조회',
    note: '5번이 0이라서 필터가 B를 놓칩니다. 이 답을 믿으면 판매 중인 상품이 검색에서 빠집니다.',
  },
  {
    label: 'B로 재구축',
    id: 'B',
    before: empty,
    action: '재구축',
    note: '원본에 남은 B만 빈 배열에 다시 넣습니다. 5번이 켜져 B가 조회 후보에 돌아옵니다.',
  },
];

function Diagram({ scene, deletion }: { scene: Scene; deletion: boolean }) {
  const { id, action, before, note } = scene;
  const clearing = action === '강제 삭제';
  const reading = action === '조회';
  const bits = reading ? before : write(before, id, clearing ? 0 : 1);
  const { values, maybe } = probe(bits, id);
  const exists = id === 'B' || (!deletion && id === 'A');
  const error = reading && maybe !== exists;
  const changed = bits.filter((bit, index) => bit !== before[index]).length;
  const verdict = reading
    ? maybe
      ? '있을 수 있음'
      : '확실히 없음'
    : clearing
      ? '강제 초기화'
      : '기록 완료';
  const check = !maybe && !error ? '원본 조회 생략' : `원본에 ${id} ${exists ? '있음' : '없음'}`;
  const targets = positions[id];

  return (
    <>
      <div
        className="bf-board"
        role="img"
        aria-label={`${id} ${action}. ${targets.join(', ')}번의 결과는 ${values.join(', ')}`}
      >
        <div className="bf-input">
          <svg
            width="18"
            height="18"
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            aria-hidden="true"
          >
            <path d="M2 3h8l8 8-7 7-9-9z" strokeLinejoin="round" />
            <circle cx="6.5" cy="7" r="1.3" />
          </svg>
          상품 {id} <span>{action}</span>
        </div>
        <div className="bf-routes">
          <svg viewBox="0 0 120 120" preserveAspectRatio="none" fill="none" aria-hidden="true">
            {targets.map((target, i) => {
              const start = 20 + i * 40;
              const end = ((target + 0.5) * 120) / width;
              const path = `M${start} 65 C${start} 92 ${end} 92 ${end} 120`;
              return (
                <g key={i} style={{ '--i': i } as CSSProperties}>
                  <path d={`M60 0 C60 20 ${start} 14 ${start} 35`} />
                  <path className="bf-branch" d={`M60 0 C60 20 ${start} 14 ${start} 35`} pathLength="1" />
                  <path d={path} />
                  <path className="bf-pulse" d={path} pathLength="1" />
                </g>
              );
            })}
          </svg>
          {targets.map((target, i) => (
            <span key={i}>
              h<sub>{i + 1}</sub> → <b>{target}</b>
            </span>
          ))}
        </div>
        <div className="bf-bits">
          {bits.map((bit, index) => {
            const hit = targets.indexOf(index);
            return (
              <div key={index} style={{ '--i': hit } as CSSProperties}>
                <div className="bf-slot">
                  <b data-bit={before[index]}>{before[index]}</b>
                  {hit !== -1 && (
                    <b className="bf-arrival" data-bit={bit} data-changed={bit !== before[index]}>
                      {bit}
                    </b>
                  )}
                </div>
                <small>{index}</small>
              </div>
            );
          })}
        </div>
        {reading ? (
          <div className="bf-collect" aria-hidden="true">
            {values.map((bit, i) => (
              <b
                key={i}
                data-bit={bit}
                style={
                  {
                    '--i': i,
                    '--origin': `calc(${((targets[i] + 0.5) / width - 0.5) * 100}cqw - ${(i - 1) * 36}px)`,
                  } as CSSProperties
                }
              >
                {bit}
              </b>
            ))}
          </div>
        ) : (
          <div className="bf-occupancy">
            켜진 비트 {bits.filter(Boolean).length} / {width}
          </div>
        )}
      </div>
      <figcaption aria-live="polite" aria-atomic="true">
        <div className="bf-result">
          <strong>{verdict}</strong>
          <span>{reading ? check : `${changed}칸 ${clearing ? '꺼짐' : '새로 켜짐'}`}</span>
          {error && <b>{maybe ? '거짓 양성' : '거짓 음성'}</b>}
        </div>
        {note}
      </figcaption>
    </>
  );
}

export function Bloom({ deletion = false }: { deletion?: boolean }) {
  const scenes = deletion ? removal : basics;
  const ref = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);
  const [mode, setMode] = useState<'play' | 'pause' | 'single'>('play');
  const [step, setStep] = useState(0);
  const [run, setRun] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [reduced, setReduced] = useState(false);

  useLayoutEffect(() => {
    ref.current
      ?.getAnimations({ subtree: true })
      .forEach((animation) => animation.updatePlaybackRate(speed));
  }, [run, speed]);

  // Without CSS animation events, advance only after an explicit play request.
  useEffect(() => {
    if (!reduced || !visible || mode !== 'play') return;
    const timer = window.setTimeout(advance, 5800 / speed);
    return () => window.clearTimeout(timer);
  }, [reduced, visible, mode, step, speed, run]);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    function syncMotion() {
      setReduced(media.matches);
      if (media.matches) setMode('single');
    }
    syncMotion();
    media.addEventListener('change', syncMotion);
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.intersectionRatio >= 0.45), {
      threshold: 0.45,
    });
    observer.observe(ref.current!);
    return () => {
      observer.disconnect();
      media.removeEventListener('change', syncMotion);
    };
  }, []);

  function select(index: number, play = false) {
    setStep(index);
    setRun((n) => n + 1);
    setMode(play ? 'play' : 'single');
  }

  function advance() {
    if (step + 1 < scenes.length) select(step + 1, true);
    else setMode('single');
  }

  function togglePlay() {
    if (mode === 'single') select(0, true);
    else setMode(mode === 'play' ? 'pause' : 'play');
  }

  return (
    <figure
      className="bf-lab"
      id={deletion ? undefined : 'figure'}
      ref={ref}
      aria-label={deletion ? '공유 비트를 지우는 실험' : '블룸 필터에 상품 추가와 조회'}
      data-paused={!visible || mode === 'pause'}
      data-action={scenes[step].action}
      data-danger={deletion && scenes[step].action !== '재구축'}
    >
      <div className="bf-tabs" role="group" aria-label="장면 선택">
        {scenes.map(({ label }, i) => (
          <button key={label} aria-pressed={i === step} onClick={() => select(i)}>
            {label}
          </button>
        ))}
      </div>
      <Diagram key={run} scene={scenes[step]} deletion={deletion} />
      <div className="bf-player">
        <button onClick={togglePlay}>
          {mode === 'play' ? 'Ⅱ 일시정지' : mode === 'pause' ? '▶ 이어보기' : '▶ 전체 재생'}
        </button>
        <div className="bf-track" aria-hidden="true">
          {scenes.map(({ label }, i) => (
            <div key={label} data-filled={i < step || (i === step && mode === 'single')}>
              {i === step && mode !== 'single' && <span key={run} onAnimationEnd={advance} />}
            </div>
          ))}
        </div>
        <PlaybackSpeed speed={speed} onChange={setSpeed} />
        <button onClick={() => select(step)}>↻ 다시 보기</button>
      </div>
    </figure>
  );
}

const format = new Intl.NumberFormat('ko-KR');

export function Cost() {
  const [missing, setMissing] = useState(90);
  const [error, setError] = useState(1);
  const { reads, saved, falsePositives, megabytes } = estimate(missing, error);
  return (
    <figure className="bf-lab bf-cost" aria-label="10만 건 중 원본 조회 횟수 계산">
      <label>
        없는 상품 요청 비율 <strong>{missing}%</strong>
        <input
          type="range"
          min="0"
          max="100"
          step="5"
          value={missing}
          onChange={(e) => setMissing(Number(e.target.value))}
        />
      </label>
      <div className="bf-rate">
        목표 거짓 양성률
        <div className="bf-tabs" role="group" aria-label="목표 거짓 양성률">
          {[1, 0.1, 0.01].map((rate) => (
            <button key={rate} aria-pressed={rate === error} onClick={() => setError(rate)}>
              {rate}%
            </button>
          ))}
        </div>
      </div>
      <div className="bf-bar" aria-hidden="true">
        <span style={{ width: saved / 1000 + '%' }} />
      </div>
      <div className="bf-counts">
        <strong>생략 {format.format(saved)}건</strong>
        <b>원본 조회 {format.format(reads)}건</b>
      </div>
      <figcaption aria-live="polite">
        원본 조회 중 약 {format.format(falsePositives)}건이 거짓 양성입니다. 상품 1,000만 개에 필요한 비트
        배열은 약 {megabytes.toFixed(2)} MB입니다.
      </figcaption>
    </figure>
  );
}
