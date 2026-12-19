import { useEffect, useRef, useState } from 'react';
import { serviceState, type PodSettings } from './service-model';
import './service-scene.css';

const initial: PodSettings = { matches: true, ready: true, replaced: false };
const travelMs = 2600;
const cycleMs = travelMs + 900; // Hold the receipt checkmark before the next connection.

function Bill() {
  return (
    <svg className="delivery-bill" viewBox="0 0 56 70" fill="none" aria-hidden="true">
      <path
        d="M5 3H38L51 16V66L44 61L36 66L28 61L20 66L12 61L5 66Z"
        fill="var(--surface)"
        stroke="var(--soft)"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M38 3V16H51" stroke="var(--soft)" strokeWidth="1.6" />
      <path d="M13 15H28M13 21H22" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
      <path
        d="M13 31H30M39 31H43M13 37H25M39 37H43M13 43H43"
        stroke="var(--soft)"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M14 48V55M17 48V55M22 48V55M28 48V55M35 48V55M42 48V55"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path d="M24 48V55M31 48V55M39 48V55" stroke="currentColor" />
    </svg>
  );
}

function Pod({
  id,
  ready,
  matches,
  chosen,
  received,
}: {
  id: number;
  ready: boolean;
  matches: boolean;
  chosen: boolean;
  received: boolean;
}) {
  return (
    <div
      className="delivery-pod"
      data-selected={chosen}
      data-eligible={matches && ready}
      data-replaced={id === 7}
    >
      <svg viewBox="0 0 80 78" fill="none" aria-hidden="true">
        <path d="M4 56L39 39L76 56L40 74Z" fill="currentColor" opacity=".11" />
        <g stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
          <path d="M8 19L40 4L72 19L40 34Z" fill="currentColor" fillOpacity=".2" />
          <path d="M8 19V54L40 70V34Z" fill="currentColor" fillOpacity=".05" />
          <path d="M40 34L72 19V54L40 70Z" fill="currentColor" fillOpacity=".14" />
          <path d="M20 13L52 28V40L59 37V25L27 10" fill="currentColor" fillOpacity=".35" />
          <path d="M15 44L27 50M15 49L21 52" strokeLinecap="round" />
        </g>
        {received && (
          <g className="delivery-received">
            <circle cx="65" cy="56" r="12" fill="currentColor" stroke="var(--surface)" strokeWidth="2" />
            <path
              d="M60 56L64 60L70 52"
              stroke="var(--paper)"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        )}
      </svg>
      <div className="delivery-pod-label">
        <div>
          <b>P{id}</b> <span data-ok={ready}>{ready ? 'Ready' : 'NotReady'}</span>
        </div>
        <div>{matches ? 'app=orders' : 'app=job'}</div>
        <strong>10.1.0.{id}:8080</strong>
      </div>
      <div className="delivery-base" aria-hidden="true">
        <i />
        <i />
      </div>
    </div>
  );
}

// One illuminated path per connection. Both the leading dot and the trail
// use the same normalized path length, including when the diagram resizes.
function Wire({
  path,
  progress,
  disabled = false,
  base = true,
}: {
  path: string;
  progress: number;
  disabled?: boolean;
  base?: boolean;
}) {
  const route = { d: path, pathLength: 100 };
  return (
    <g fill="none" strokeLinecap="round">
      {base && (
        <path
          {...route}
          stroke={disabled ? 'var(--viz-edge)' : 'var(--viz-wire)'}
          strokeWidth="2"
          strokeDasharray={disabled ? '2 4' : undefined}
        />
      )}
      {progress > 0 && (
        <>
          <path {...route} stroke="currentColor" strokeWidth="2.4" strokeDasharray={progress + ' 200'} />
          {progress < 100 && (
            <>
              <path
                {...route}
                stroke="currentColor"
                opacity=".22"
                strokeWidth="14"
                strokeDasharray="0.5 200"
                strokeDashoffset={-progress}
              />
              <path
                {...route}
                stroke="var(--ink)"
                strokeWidth="7"
                strokeDasharray="0.5 200"
                strokeDashoffset={-progress}
              />
            </>
          )}
        </>
      )}
    </g>
  );
}

export default function ServiceScene() {
  const [settings, setSettings] = useState(initial);
  const [elapsed, setElapsed] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [visible, setVisible] = useState(false);
  const order = Math.floor(elapsed / cycleMs) + 1;
  const progress = Math.min(100, ((elapsed % cycleMs) / travelMs) * 100);
  const { matches, ready, replaced } = settings;
  const { pod, addresses, target } = serviceState(settings, order);
  const done = progress === 100;
  const routed = progress >= 45;
  const eligible = addresses.filter((item) => item.ready).length;
  const travel = Math.min(100, Math.max(0, (progress - 45) * 2));
  const branches = useRef<SVGSVGElement>(null);
  const [width, setWidth] = useState(400);
  // Keep the branch geometry in screen pixels so the animated dash ends at the arrow.
  useEffect(() => {
    const svg = branches.current;
    if (!svg) return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry.contentRect.width) setWidth(entry.contentRect.width);
    });
    const viewport = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(svg);
    viewport.observe(svg);
    return () => {
      observer.disconnect();
      viewport.disconnect();
    };
  }, []);
  const middle = width / 2;
  const branch = (sign: number) => {
    const end = middle + (sign * width) / 4;
    return `M${middle} 0V16Q${middle} 25 ${middle + 9 * sign} 25H${end - 9 * sign}Q${end} 25 ${end} 34V58`;
  };
  const left = branch(-1);
  const right = branch(1);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPlaying(!reduced.matches);
    const pauseIfReduced = () => {
      if (reduced.matches) setPlaying(false);
    };
    reduced.addEventListener('change', pauseIfReduced);
    return () => reduced.removeEventListener('change', pauseIfReduced);
  }, []);

  useEffect(() => {
    if (!playing || !visible) return;
    let frame: number;
    let previous = performance.now();
    function advance(now: number) {
      // Don't skip orders when the browser resumes a background tab.
      const delta = Math.max(0, Math.min(now - previous, 100));
      previous = now;
      setElapsed((time) => time + delta);
      frame = requestAnimationFrame(advance);
    }
    frame = requestAnimationFrame(advance);
    return () => cancelAnimationFrame(frame);
  }, [playing, visible]);

  function seek(value: number) {
    setPlaying(false);
    setElapsed((order - 1) * cycleMs + (value / 100) * travelMs);
  }

  function configure(next: PodSettings) {
    // A connection already routed to a Pod cannot move to another one.
    if (routed) setElapsed(order * cycleMs);
    setSettings(next);
  }

  function reset() {
    setElapsed(0);
    setSettings(initial);
  }

  const caption = done
    ? `주문 #${order} 도착 · P${target}에서 처리합니다.`
    : routed
      ? `목적지가 10.1.0.${target}:8080으로 바뀝니다.`
      : progress >= 28
        ? `새 연결을 받을 수 있는 Pod는 ${eligible}개입니다.`
        : progress > 0
          ? '쇼핑몰이 orders:80으로 새 연결을 엽니다.'
          : `지금 주문을 보내면 ${eligible === 2 ? '두 Pod 중 하나가' : 'P2만'} 받습니다.`;

  return (
    <section id="figure" className="order-delivery" aria-label="Service가 주문을 전달하는 과정">
      <div className="delivery-tools">
        <button
          type="button"
          className="delivery-action"
          onClick={() => setPlaying(!playing)}
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor" aria-hidden="true">
            <path d={playing ? 'M2 1H5V13H2ZM9 1H12V13H9Z' : 'M2 1L13 7L2 13Z'} />
          </svg>
          {playing ? '일시 정지' : '연속 재생'}
        </button>
        <button type="button" className="delivery-reset" onClick={reset}>
          초기화
        </button>
      </div>

      <div className="delivery-front">
        <div className="delivery-shop">
          <Bill />
          <b>주문 #{order}</b>
        </div>
        <div className="delivery-input" data-active={progress >= 28} aria-hidden="true">
          <svg viewBox="0 0 100 20" preserveAspectRatio="none">
            <Wire path="M0 10H100" progress={Math.min(100, progress / 0.28)} />
          </svg>
        </div>
        <div className="delivery-service" data-active={progress >= 28}>
          <span>Service</span>
          <b>orders:80</b>
          <span>10.96.0.10</span>
        </div>
        <div className="delivery-selector">
          <span>ClusterIP 고정</span>
          <span>
            selector <b>app=orders</b>
          </span>
        </div>
      </div>
      <div className="delivery-branches" aria-hidden="true">
        <svg ref={branches} viewBox={`0 0 ${width} 64`} preserveAspectRatio="none">
          <Wire path={left} progress={0} />
          <Wire path={right} progress={0} disabled={!matches || !ready} />
          <Wire path={target === 2 ? left : right} progress={travel} base={false} />
        </svg>
        {[2, pod].map((id) => (
          <i key={id} data-chosen={routed && id === target} />
        ))}
      </div>
      <div className="delivery-pods">
        <Pod id={2} ready matches chosen={routed && target === 2} received={done && target === 2} />
        <Pod
          key={pod}
          id={pod}
          ready={ready}
          matches={matches}
          chosen={routed && target === pod}
          received={done && target === pod}
        />
      </div>

      <div className="delivery-playhead">
        <input
          type="range"
          value={progress}
          min={0}
          max={100}
          step="1"
          aria-label="주문 전달 시점"
          aria-valuetext={caption}
          onChange={(event) => seek(+event.target.value)}
        />
        <div aria-live={playing ? 'off' : 'polite'}>{caption}</div>
      </div>
      <div className="delivery-config">
        <b>P{pod} 설정</b>
        <div className="delivery-options" role="group" aria-label={`P${pod} 라벨`}>
          <button
            type="button"
            aria-pressed={matches}
            onClick={() => !matches && configure({ ...settings, matches: true })}
          >
            app=orders
          </button>
          <button
            type="button"
            aria-pressed={!matches}
            onClick={() => matches && configure({ ...settings, matches: false })}
          >
            app=job
          </button>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={ready}
          onClick={() => configure({ ...settings, ready: !ready })}
        >
          <i aria-hidden="true" />
          Ready
        </button>
        <button type="button" disabled={replaced} onClick={() => configure({ ...settings, replaced: true })}>
          {replaced ? 'P7로 교체됨' : 'P5 교체'}
        </button>
      </div>

      <div className="delivery-info" aria-live="polite">
        <div className="delivery-count">
          <b>EndpointSlice</b>
          <span>
            주소 {addresses.length}개 · 전달 가능 {eligible}개
          </span>
        </div>
        <div className="delivery-records">
          {addresses.map((item) => (
            <div key={item.id}>
              <b>P{item.id}</b> <span>{item.ip}</span>{' '}
              <span data-ok={item.ready}>ready={String(item.ready)}</span>
            </div>
          ))}
        </div>
        <p>
          {replaced && 'P5의 10.1.0.5 대신 P7은 10.1.0.7을 씁니다. '}
          {!matches
            ? `P${pod}의 라벨이 selector와 달라 주소가 목록에서 빠집니다.`
            : !ready
              ? `P${pod}의 주소는 남지만 준비될 때까지 새 연결은 P2만 받습니다.`
              : '두 Pod 모두 라벨이 일치하고 준비됐습니다.'}
        </p>
      </div>
      <small>
        EndpointSlice는 전달 규칙에 쓰이는 주소 목록입니다. 이 예시는 주문마다 새 연결을 열고, 두 Pod가
        준비되면 번갈아 선택해 천천히 보여 줍니다. 실제 선택 순서는 달라질 수 있습니다.
      </small>
    </section>
  );
}
