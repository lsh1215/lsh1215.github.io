import { useEffect, useId, useState } from 'react';
import { getOrdersState, ordersPerPod, ordersScenes } from './orders-model';
import './orders-scene.css';

type State = ReturnType<typeof getOrdersState>;
type Server = State['servers'][number];

function Route({ d, busy, end }: { d: string; busy?: boolean; end?: [number, number] }) {
  return (
    <g className={busy ? 'os-route os-busy' : 'os-route'}>
      <path d={d} stroke="currentColor" opacity=".38" strokeWidth="2" />
      <path d={d} stroke="currentColor" strokeWidth="3.5" className="os-flow" />
      {end && (
        <path
          transform={`translate(${end.join(' ')})`}
          d="M-5 -5 0 0 5 -5"
          stroke="currentColor"
          strokeWidth="2.2"
        />
      )}
    </g>
  );
}

function Ingress({ state, compact }: { state: State; compact: boolean }) {
  const x = compact ? 14 : 168;
  const service = compact ? 244 : 452;
  const incoming = state.rate > 200;
  return (
    <>
      <g transform={`translate(${x} 11)`}>
        <path
          d="M0 0H25L35 10V47L29 43L23 47L17 43L11 47L5 43L0 47Z"
          fill="var(--surface)"
          stroke="var(--soft)"
          strokeWidth="1.5"
        />
        <path d="M25 0V10H35" stroke="var(--soft)" strokeWidth="1.5" />
        <path d="M7 10h10 M7 16h6" stroke="var(--viz-blue)" strokeWidth="3" />
        <path d="M7 24h20 M7 29h13 M7 35h21" stroke="var(--soft)" strokeWidth="1.4" />
        <text x="80" y="16" fontSize="15" fill="var(--soft)">
          주문
        </text>
        <text x="80" y="39" fontSize="18" fontWeight="700">
          {state.rate}건/초
        </text>
      </g>
      <Route d={`M${x + 124} 35H${service - 67}`} busy={incoming} />
      <path d={`M${service - 73} 30l7 5 -7 5`} stroke={incoming ? 'var(--viz-orange)' : 'var(--viz-blue)'} strokeWidth="2" />
      <g transform={`translate(${service} 35)`}>
        <rect
          x="-56"
          y="-29"
          width="112"
          height="58"
          rx="14"
          fill="var(--viz-blue-bg)"
          stroke="var(--viz-blue)"
          strokeWidth="1.5"
        />
        <text y="-6" fontSize="14" fill="var(--viz-blue)">
          Service
        </text>
        <text y="15" fontSize="20" fontWeight="650">
          orders
        </text>
      </g>
    </>
  );
}

function Parcel({ down, busy }: { down: boolean; busy: boolean }) {
  return (
    <g
      className={down ? 'os-offline' : busy ? 'os-busy' : 'os-parcel'}
      stroke="currentColor"
      strokeWidth="1.45"
    >
      <path fill="currentColor" fillOpacity=".33" d="M0 -24 23 -13 0 -2 -23 -13Z" />
      <path fill="currentColor" fillOpacity=".10" d="M-23 -13 0 -2V24L-23 12Z" />
      <path fill="currentColor" fillOpacity=".23" d="M23 -13 0 -2V24L23 12Z" />
      <path d="M-13 -18 10 -7V2L14 0V-9L-9 -20Z" fill="currentColor" stroke="none" />
      <path d="M-17 -2l10 5m-10 -1 6 3" strokeWidth="2" />
      {down && <path d="M-11 -11L11 11 M11 -11L-11 11" strokeWidth="4" />}
    </g>
  );
}

function Rack({ server, perPod, compact }: { server: Server; perPod: number; compact: boolean }) {
  const { name, down, pods } = server;
  const width = compact ? 240 : 218;
  const height = compact ? 71 : 121;
  const busy = perPod > ordersPerPod;
  const trim = down ? 'var(--viz-red)' : 'var(--viz-wire)';
  return (
    <>
      <rect
        width={width}
        height={height + 6}
        rx="12"
        fill={down ? 'var(--viz-red-bg)' : 'var(--surface)'}
        stroke={trim}
        strokeWidth="1.5"
      />
      {pods.map((pod, i) => (
        <g key={i} transform={`translate(${(width * (1 + i * 2)) / 4} 0)`}>
          <rect
            x={-width / 4 + 6}
            y="6"
            rx="8"
            width={width / 2 - 12}
            height={height - 11}
            fill={down || !pod ? 'var(--paper)' : busy ? 'var(--viz-orange-bg)' : 'var(--viz-blue-bg)'}
            stroke={down ? 'var(--viz-red)' : !pod ? 'var(--viz-edge)' : busy ? 'var(--viz-orange)' : 'var(--viz-blue)'}
            strokeDasharray={!pod || down ? '4 5' : undefined}
          />
          {pod ? (
            <g key={pod} className="os-pod">
              <g transform={compact ? 'translate(-30 35) scale(.73)' : 'translate(0 39)'}>
                <Parcel down={down} busy={busy} />
              </g>
              <g transform={compact ? 'translate(18 31)' : 'translate(0 85)'}>
                <text fontWeight="700" fontSize={compact ? 16 : 18} fill={down ? 'var(--viz-red)' : 'var(--ink)'}>
                  {pod}
                </text>
                <text
                  y="19"
                  fontSize={compact ? 13 : 14}
                  fill={down ? 'var(--viz-red)' : busy ? 'var(--viz-orange)' : 'var(--viz-blue)'}
                >
                  {down ? '중단' : `${perPod}건/초`}
                </text>
              </g>
            </g>
          ) : down ? (
            <path
              d={compact ? 'M-6 29L6 41M6 29L-6 41' : 'M-7 53L7 67M7 53L-7 67'}
              stroke="var(--viz-red)"
              strokeWidth="3"
            />
          ) : (
            <text y={height / 2 + 5} fontSize="14" fill="var(--soft)">
              빈자리
            </text>
          )}
        </g>
      ))}
      <g transform={`translate(0 ${height})`}>
        <path d={`M0 0H${width}v16l-5 5H0Z`} fill="var(--viz-slate)" stroke={trim} strokeWidth="1.5" />
        <path d={`M0 16H${width - 5}l5 -5`} stroke={trim} />
        <path d="M10 8h6m6 0h6" stroke={down ? 'var(--viz-red)' : 'var(--viz-blue)'} strokeWidth="3.5" />
        <path
          transform={`translate(${width - 38} 5)`}
          d="M0 0v6M6 0v6M12 0v6M18 0v6M24 0v6"
          stroke={trim}
          strokeWidth="2"
        />
      </g>
      <g transform={compact ? 'translate(-34 46)' : 'translate(109 51)'} fill={down ? 'var(--viz-red)' : 'var(--viz-text)'}>
        <text y={compact ? 0 : height} fontSize={compact ? 15 : 17} fontWeight="650">
          서버 {name}
          {down && !compact && ' 중단'}
        </text>
        {down && compact && (
          <text y="19" fontSize="14">
            중단
          </text>
        )}
      </g>
    </>
  );
}

function Cluster({ state, compact }: { state: State; compact: boolean }) {
  const busy = state.perPod > ordersPerPod;
  const racks = state.servers.map((server, i) => {
    const x = compact ? 81 : 13 + 250 * i;
    const y = compact ? 104 + 125 * i : 130;
    const exits = server.pods.flatMap((pod, slot) =>
      !server.down && pod ? [x + (compact ? 60 : 54.5) * (1 + 2 * slot)] : [],
    );
    return { x, y, server, exits, junction: compact ? y - 22 : 94 };
  });
  const exits = racks.flatMap((rack) => rack.exits);
  const mobileBranches = racks.filter((rack) => rack.exits.length);
  return (
    <svg
      viewBox={compact ? '0 0 328 455' : '0 0 744 313'}
      aria-hidden="true"
      className={compact ? 'os-compact' : 'os-wide'}
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      textAnchor="middle"
    >
      <Ingress state={state} compact={compact} />
      {compact ? (
        <>
          <Route
            busy={busy}
            d={`M244 64V66Q244 72 238 72H12Q6 72 6 78V${mobileBranches[mobileBranches.length - 1].junction}`}
          />
          {mobileBranches.map(({ junction, exits, server }) => (
            <Route key={server.name} d={`M6 ${junction}H${exits[exits.length - 1]}`} busy={busy} />
          ))}
        </>
      ) : (
        <>
          <Route d="M452 64V94" busy={busy} />
          <Route busy={busy} d={`M452 94H${Math.min(...exits)}`} />
          {Math.max(...exits) > 452 && <Route busy={busy} d={`M452 94H${Math.max(...exits)}`} />}
        </>
      )}
      {racks.map(({ x, y, server, exits, junction }) => (
        <g key={server.name}>
          {exits.map((exit) => (
            <Route key={exit} d={`M${exit} ${junction}V${y - 6}`} busy={busy} end={[exit, y - 6]} />
          ))}
          <g transform={`translate(${x} ${y})`}>
            <Rack server={server} perPod={state.perPod} compact={compact} />
          </g>
        </g>
      ))}
    </svg>
  );
}

// Both figures share the expanded cluster, but each keeps its own reading position.
const chapters = {
  load: {
    title: 'Pod 한 개가 받는 주문량',
    scenes: [0, 1, 2],
    initial: 1,
    reset: '평상시로 돌아가기',
    note: '주문을 고르게 나눠 받는다고 가정했습니다. 주황색은 초당 100건을 넘겨 받는 Pod를 나타냅니다.',
  },
  recovery: {
    title: '서버 A가 멈춘 뒤의 주문 경로',
    scenes: [2, 3, 4],
    initial: 4,
    reset: '장애 전으로 돌아가기',
    note: '장애 감지와 퇴거, 새 Pod의 준비에 걸리는 시간은 생략했습니다.',
  },
} as const;

export default function OrdersScene({ chapter }: { chapter: keyof typeof chapters }) {
  const { title, scenes, initial, reset, note } = chapters[chapter];
  const titleId = useId();
  const [index, setIndex] = useState<number>(initial);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setPaused(media.matches);
    sync();
    media.addEventListener('change', sync);
    return () => media.removeEventListener('change', sync);
  }, []);
  const state = getOrdersState(index);
  const description = state.servers
    .map(
      ({ name, down, pods }) =>
        `서버 ${name} ${down ? '중단' : '정상'}, ${pods.map((p) => p || (down ? '사용 불가' : '빈자리')).join(', ')}`,
    )
    .join('. ');
  return (
    <section
      className="orders-scene"
      aria-labelledby={titleId}
      data-paused={paused}
      data-scene={index}
      data-chapter={chapter}
    >
      <div className="os-heading">
        <strong id={titleId}>{title}</strong>
        <div>
          <button type="button" onClick={() => setIndex(scenes[0])} title={reset} aria-label={reset}>
            <svg
              viewBox="0 0 20 20"
              width="18"
              height="18"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              aria-hidden="true"
            >
              <path d="M3 3v6h6 M3 9a7.2 7.2 0 1 1 1 5" />
            </svg>
          </button>
          <button
            type="button"
            onClick={() => setPaused(!paused)}
            aria-label={paused ? '주문 흐름 재생' : '주문 흐름 일시정지'}
            title={paused ? '주문 흐름 재생' : '주문 흐름 일시정지'}
          >
            <svg viewBox="0 0 20 20" width="18" height="18" fill="currentColor" aria-hidden="true">
              <path d={paused ? 'M5 3L17 10L5 17Z' : 'M4 3h4v14H4ZM12 3h4v14h-4Z'} />
            </svg>
          </button>
        </div>
      </div>
      <p className="os-settings">
        {chapter === 'load' ? `Pod당 목표 초당 ${ordersPerPod}건` : `목표 Pod ${state.target}개`} · 서버당
        최대 2개
      </p>
      <div role="group" aria-label={title} className="os-stages">
        {scenes.map((i) => (
          <button type="button" key={i} aria-pressed={index === i} onClick={() => setIndex(i)}>
            {chapter === 'recovery' && i === 2 ? '장애 전' : ordersScenes[i].label}
          </button>
        ))}
      </div>
      <div
        role="img"
        aria-label={`초당 주문 ${state.rate}건. orders Service가 준비된 Pod에 초당 ${state.perPod}건씩 분배. ${description}.`}
      >
        <Cluster state={state} compact={false} />
        <Cluster state={state} compact />
      </div>
      <div aria-live="polite" aria-atomic="true">
        <div className="os-metrics">
          <span>
            필요 <b>{state.needed}개</b>
          </span>
          <span>
            목표 <b>{state.target}개</b>
          </span>
          <span>
            준비 완료 <b>{state.ready}개</b>
          </span>
          <strong data-short={!!state.deficit}>
            {state.deficit ? `${state.deficit}개 부족` : '목표 충족'}
          </strong>
        </div>
        <p className="os-explanation">{state.explanation}</p>
      </div>
      <p className="os-footnote">{note}</p>
    </section>
  );
}
