import { useEffect, useState } from 'react';
import './bridge.css';

const local = [
  [
    'web에서 시작',
    'wget이 127.0.0.1의 5432번으로 연결을 요청합니다. 숫자 주소라 이름을 조회할 필요가 없습니다.',
  ],
  ['web의 lo', '127.0.0.1은 루프백 주소입니다. 패킷이 web 안에서 돌아옵니다.'],
  ['연결 거절', 'web의 Nginx는 80번에서 기다립니다. 5432번을 듣는 프로그램이 없어 연결이 거절됩니다.'],
];
const remote = [
  ['web에서 시작', 'wget이 db의 주소를 조회합니다. 도커의 내장 DNS가 172.20.0.3을 알려 줍니다.'],
  ['web의 eth0', 'web의 경로표에 따르면 172.20.0.3으로 갈 때는 eth0를 사용합니다.'],
  [
    '첫 번째 veth 쌍',
    'web의 eth0로 보낸 프레임이 첫 번째 쌍의 반대쪽 끝에 도착합니다. 여기는 리눅스 호스트입니다.',
  ],
  ['브리지', '브리지는 프레임에 적힌 목적지 MAC 주소를 보고 db 쪽 포트로 보냅니다.'],
  ['두 번째 veth 쌍', '호스트에 있는 두 번째 쌍의 한쪽 끝에서 프레임을 보내면 db의 eth0에서 받습니다.'],
  ['db의 5432번', 'db의 httpd가 연결을 받습니다. HTTP 요청에 돌아오는 응답은 db-ok입니다.'],
];

function Terminal() {
  return (
    <g transform="translate(54 59)" stroke="var(--viz-blue)" strokeWidth="1.4">
      <rect x="-19" y="-15" width="38" height="30" rx="5" fill="var(--viz-blue-bg)" />
      <path d="M-18 -7H18M-12 -11h1m4 0h1" />
      <path d="M-10 -1l5 4-5 4m10 0h7" strokeWidth="2" />
    </g>
  );
}

function Server() {
  return (
    <g transform="translate(252 59)" stroke="var(--viz-green)" strokeWidth="1.35">
      {[-15, 1].map((y) => (
        <g key={y} transform={`translate(0 ${y})`}>
          <rect x="-21" width="42" height="14" rx="3" fill="var(--viz-green-bg)" />
          <path d="M-15 7h2m5 0h2" strokeWidth="3" />
          <path d="M6 5v4m4-4v4m4-4v4" />
        </g>
      ))}
    </g>
  );
}

function Coupler({ x, color }: { x: number; color: string }) {
  return (
    <g transform={`translate(${x} 149)`} stroke={color} strokeWidth="1.4">
      <path d="M0 0V50" stroke="var(--viz-edge)" strokeWidth="8" />
      {[false, true].map((flip) => (
        <g key={String(flip)} transform={flip ? 'translate(0 50) rotate(180)' : undefined}>
          <path d="M-13 -9H13V3L8 9H-8L-13 3Z" fill="var(--paper)" />
          <path d="M-7 -4V1M-2 -4V1M3 -4V1M8 -4V1" />
          <path d="M-5 10h10m-10 4h10" />
        </g>
      ))}
    </g>
  );
}

// Every path ends at one stop. The step controls, traces and explanation use this same clock.
const through = [
  'M54 76V149',
  'M54 149V199',
  'M54 199V228Q54 237 63 237H243Q252 237 252 228V199',
  'M252 199V149',
  'M252 149V76',
];
const loop = ['M54 76V102Q54 116 68 116H87', 'M87 116H110Q124 116 124 102V78'];

function MapView({ bridge, position }: { bridge: boolean; position: number }) {
  const paths = bridge ? through : loop;
  const color = bridge ? 'var(--viz-green)' : 'var(--viz-orange)';
  const arrived = position >= paths.length;
  return (
    <svg
      viewBox="0 0 340 279"
      role="img"
      aria-label={
        bridge
          ? 'web의 eth0와 db의 eth0가 각각 한 쌍의 veth로 호스트 브리지에 연결됩니다.'
          : 'web 안의 lo에서 5432번으로 돌아오는 경로입니다. 브리지로 나가지 않습니다.'
      }
      fill="none"
      textAnchor="middle"
      strokeLinecap="round"
      strokeLinejoin="round"
      fontSize="14"
    >
      {[0, 1].map((i) => (
        <g key={i} transform={`translate(${4 + i * 174} 5)`}>
          <rect
            width="158"
            height="160"
            rx="15"
            fill={i ? 'var(--viz-green-bg)' : 'var(--viz-blue-bg)'}
            stroke={i ? 'var(--viz-green)' : 'var(--viz-blue)'}
            strokeDasharray="5 4"
          />
          <text x="79" y="23" fontSize="15" fontWeight="680" fill={i ? 'var(--viz-green)' : 'var(--viz-blue)'}>
            {i ? 'db' : 'web'}
          </text>
        </g>
      ))}
      <Terminal />
      <Server />
      <g fill="var(--viz-text)">
        <text x="44" y="96" textAnchor="end" fontSize="13">
          wget
        </text>
        <text x="124" y="56" fill="var(--viz-orange)">
          5432
        </text>
        <text x="89" y="107" fill={bridge ? 'var(--soft)' : color}>
          lo
        </text>
        <text x="282" y="64" textAnchor="start">
          5432
        </text>
        <text x="294" y="110" fontSize="13" fill="var(--soft)">
          172.20.0.3
        </text>
        <text x="98" y="154">
          eth0
        </text>
        <text x="297" y="154">
          eth0
        </text>
        <text x="170" y="184" fill="var(--soft)" fontSize="13">
          리눅스 호스트
        </text>
        <text x="105" y="205" fill="var(--viz-blue)">
          veth 1
        </text>
        <text x="201" y="205" fill="var(--viz-green)">
          veth 2
        </text>
      </g>
      <path d="M124 70V78" stroke="var(--viz-wire)" strokeWidth="7" />
      <path d="M23 234L32 221H307L317 234V266L311 273H23Z" fill="var(--viz-slate)" stroke="var(--viz-wire)" />
      <path d="M23 234H317M23 266H311L317 261" stroke="var(--viz-wire)" />
      <path d="M37 253h6m6 0h6" stroke="var(--viz-blue)" strokeWidth="4" />
      <path d="M277 249v9m6-9v9m6-9v9m6-9v9" stroke="var(--soft)" strokeWidth="2" />
      <text x="170" y="259" fill="var(--ink)" fontSize="15" fontWeight="620">
        브리지
      </text>
      {[...through, ...loop].map((d) => (
        <path key={d} d={d} stroke="var(--viz-wire)" strokeWidth="2.6" />
      ))}
      <Coupler x={54} color="var(--viz-blue)" />
      <Coupler x={252} color="var(--viz-green)" />
      {paths.map((d, i) => {
        const progress = Math.min(1, Math.max(0, position - i));
        const current = Math.floor(position) === i;
        return (
          <g key={d} stroke={color}>
            {progress > 0 && <path d={d} pathLength="1" strokeWidth="3" strokeDasharray={`${progress} 2`} />}
            {current &&
              [18, 9].map((w) => (
                <path
                  key={w}
                  d={d}
                  pathLength="1"
                  strokeDasharray="0.001 2"
                  strokeDashoffset={-progress}
                  strokeWidth={w}
                  opacity={w === 18 ? 0.2 : 1}
                />
              ))}
          </g>
        );
      })}
      {arrived &&
        (bridge ? (
          <path d="M245 85L252 77L259 85" stroke={color} strokeWidth="3" />
        ) : (
          <path d="M117 71L131 85M117 85L131 71" stroke={color} strokeWidth="3" />
        ))}
      {bridge && position >= 3 && <path d="M155 231l7 6-7 6" stroke={color} strokeWidth="2.5" />}
    </svg>
  );
}

export default function PacketTrip() {
  const [bridge, setBridge] = useState(true);
  const [position, setPosition] = useState(0);
  const [playing, setPlaying] = useState(false);
  const stages = bridge ? remote : local;
  const last = stages.length - 1;
  const step = Math.floor(position);
  useEffect(() => {
    if (!playing || step === last) return;
    let frame: number;
    let previous: number | undefined;
    const animate = (now: number) => {
      const delta = previous === undefined ? 0 : Math.min(now - previous, 65);
      previous = now;
      setPosition((p) => Math.min(last, p + delta / (bridge && step === 2 ? 2450 : 1700)));
      frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [playing, last, bridge, step]);

  function jump(n: number) {
    setPlaying(false);
    setPosition(n);
  }
  function play() {
    if (playing && step < last) setPlaying(false);
    else if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) jump(step === last ? 0 : last);
    else {
      if (step === last) setPosition(0);
      setPlaying(true);
    }
  }

  return (
    <figure className="brg-figure brg-trip" data-step={step} data-route={bridge ? 'bridge' : 'loopback'}>
      <strong>web에서 5432번으로 접속하기</strong>
      <div className="brg-tabs" role="group" aria-label="요청할 주소">
        {[false, true].map((b) => (
          <button
            type="button"
            key={String(b)}
            aria-pressed={bridge === b}
            onClick={() => {
              setBridge(b);
              jump(0);
            }}
          >
            {b ? 'db:5432' : '127.0.0.1:5432'}
          </button>
        ))}
      </div>
      <div className="brg-journey">
        <MapView bridge={bridge} position={position} />
        <div className="brg-panel">
          <div className="brg-buttons">
            <button
              type="button"
              aria-label="이전 단계"
              disabled={position === 0}
              onClick={() => jump(Math.ceil(position) - 1)}
            >
              <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
                <path d="M11 2L5 8L11 14" fill="none" stroke="currentColor" strokeWidth="2" />
              </svg>
            </button>
            <button type="button" onClick={play}>
              <span className="brg-motion">
                {step === last ? '다시 재생' : playing ? '일시 정지' : '경로 재생'}
              </span>
              <span className="brg-still">{step === last ? '처음으로' : '결과 보기'}</span>
            </button>
            <button
              type="button"
              aria-label="다음 단계"
              disabled={step === last}
              onClick={() => jump(step + 1)}
            >
              <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
                <path d="M5 2L11 8L5 14" fill="none" stroke="currentColor" strokeWidth="2" />
              </svg>
            </button>
          </div>
          <div aria-live="polite" aria-atomic="true">
            <b>
              {step + 1} / {stages.length}　{stages[step][0]}
            </b>
            <p>{stages[step][1]}</p>
          </div>
        </div>
      </div>
      <figcaption>
        IPv4 주소는 예시입니다. 브리지가 db의 MAC 주소를 이미 배웠다고 가정하고, 요청이 가는 길만 천천히
        보여 줍니다.
      </figcaption>
    </figure>
  );
}
