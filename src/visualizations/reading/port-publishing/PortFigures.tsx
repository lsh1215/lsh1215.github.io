import { useEffect, useState } from 'react';
import './port-figures.css';

const blue = 'var(--viz-blue)';
const coral = 'var(--viz-red)';
const mint = 'var(--tone)';
const pale = 'var(--soft)';

type Icon = 'image' | 'shell' | 'host' | 'switch' | 'api';

function Device({ kind }: { kind: Icon }) {
  if (kind === 'image') {
    return (
      <g stroke={blue}>
        {[14, 7, 0].map((y) => (
          <g transform={'translate(0 ' + y + ')'} key={y}>
            <path d="M-23 -8 0 -20 23 -8 0 4Z" fill="var(--viz-blue-depth)" />
            <path d="M-23 -8v4L0 8V4ZM0 4 23 -8v4L0 8Z" fill="var(--viz-blue-depth)" />
          </g>
        ))}
        <path d="M-9 -9 0 -14 9 -9 0 -4Z" fill={blue} />
      </g>
    );
  }
  if (kind === 'switch' || kind === 'api') {
    return (
      <g stroke={kind === 'api' ? 'var(--viz-violet)' : mint}>
        <path d="M-24 -6l8 -11h32l8 11" fill="var(--viz-slate)" />
        {[-6, 7].map((y) => (
          <g key={y} transform={'translate(0 ' + y + ')'}>
            <rect x="-24" y="0" width="48" height="12" rx="3" fill="var(--paper)" />
            <path d="M-18 6h4m4 0h2 M5 4v4m4 -4v4m4 -4v4m4 -4v4" strokeWidth="2" />
          </g>
        ))}
        <path d="M-7 -11H7m-4 -3 4 3" />
      </g>
    );
  }
  const host = kind === 'host';
  return (
    <g stroke={host ? blue : mint}>
      <rect x="-23" y="-17" width="46" height="32" rx="4" fill="var(--viz-blue-bg)" />
      <path d="M-22 -9h44M-17 -13h1m4 0h1m4 0h1" />
      <path d="M-14 -2l6 5 -6 5m11 -1H7" strokeWidth="2.4" />
      {host && <path d="M-23 15h46l6 4v2h-58v-2ZM-6 18H6" fill="var(--viz-blue-depth)" />}
    </g>
  );
}

export function PortEvidence() {
  const rows = [
    ['image', '이미지에 적힌 포트', 'docker image inspect', '80/tcp'],
    ['shell', '컨테이너 안의 응답', 'wget 127.0.0.1:80', '<!DOCTYPE html>'],
    ['host', '호스트 포트 매핑', 'docker port', '없음'],
  ] as const;
  return (
    <figure className="dpp-figure dpp-evidence">
      {rows.map(([icon, label, command, value]) => (
        <div key={icon}>
          <svg
            aria-hidden="true"
            viewBox="-31 -24 62 48"
            fill="none"
            strokeWidth="1.6"
            strokeLinejoin="round"
          >
            <Device kind={icon} />
          </svg>
          <span>
            {label}
            <small>{command}</small>
          </span>
          <b>{value}</b>
        </div>
      ))}
      <figcaption>
        포트를 공개하지 않은 Nginx 컨테이너입니다. 호스트 포트가 없어도 안에서는 페이지가 열립니다.
      </figcaption>
    </figure>
  );
}

const phases = ['요청 출발', '목적지 확인', '수신 주소 대조', '결과 확인'];
const duration = 5100;

function BindingMap({ compact, all, time }: { compact: boolean; all: boolean; time: number }) {
  const w = compact ? 312 : 584;
  const mid = w / 2;
  return (
    <svg
      aria-hidden="true"
      className={compact ? 'dpp-small' : 'dpp-large'}
      viewBox={'0 0 ' + w + ' 356'}
      fill="none"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      fontSize={compact ? 14 : 15}
      textAnchor="middle"
    >
      <rect x="2" y="142" width={w - 4} height="210" rx="16" fill="var(--surface)" stroke="var(--viz-edge)" />
      <path d={'M' + mid + ' 8V260'} stroke="var(--viz-edge)" strokeDasharray="2 6" />
      {[true, false].map((host) => {
        const accepted = !host || all;
        const checked = time >= 2;
        const finished = time >= 3;
        const source = host ? blue : mint;
        const active = checked ? (accepted ? mint : coral) : source;
        const status = accepted ? '응답 · inside' : '접속 실패';
        const showResult = finished || (checked && !accepted);
        const y =
          time < 1
            ? 101 + 49 * time
            : !checked
              ? 150 + 93 * (time - 1)
              : 243 - (accepted ? (time - 2) * 142 : 0);
        return (
          <g key={String(host)} transform={'translate(' + (host ? mid / 2 : mid * 1.5) + ' 0)'}>
            <g transform="translate(0 21)">
              <Device kind={host ? 'host' : 'shell'} />
            </g>
            <text y="64" fill="var(--ink)" fontWeight="650">
              {host ? '호스트 · curl' : '컨테이너 · wget'}
            </text>
            <text y="86" fill={source}>
              {host ? '127.0.0.1:8080' : '127.0.0.1:80'}
            </text>
            <path d="M0 98V258" stroke="var(--viz-edge)" strokeWidth="3" />
            <path
              d="M0 98V258"
              stroke={active}
              strokeWidth="3"
              pathLength="1"
              strokeDasharray="1"
              strokeDashoffset={Math.max(0, (258 - y) / 160) * (checked ? 0 : 1)}
            />
            <path d="M-5 133l5 5 5 -5" stroke={source} strokeWidth="2.5" />
            <rect x="-68" y="153" width="136" height="59" rx="10" fill="var(--paper)" stroke={source} />
            <text y="175" fill={pale}>
              {host ? '컨테이너 IP' : '루프백'}
            </text>
            <text y="198" fill={source} fontWeight="650">
              {host ? '172.20.0.3:80' : '127.0.0.1:80'}
            </text>
            <g transform="translate(0 261)">
              <circle r="12" stroke={active} fill="var(--paper)" />
              <path
                d={!checked ? 'M-4 0h8' : accepted ? 'M-5 0l4 4 7 -8' : 'M-4 -4l8 8m0 -8 -8 8'}
                stroke={active}
                strokeWidth="2.5"
              />
            </g>
            {(!checked || (accepted && !finished)) && (
              <g
                transform={'translate(0 ' + y + ')'}
                stroke={active}
                opacity={Math.min(1, Math.max(0, (Math.abs(y - 182) - 35) / 12))}
              >
                <circle r="15" fill={active} opacity=".16" stroke="none" />
                <rect x="-10" y="-7" width="20" height="14" rx="2" fill="var(--surface)" />
                <path d="M-9 -6 0 1 9 -6" />
              </g>
            )}
            <rect
              x="-61"
              width="122"
              height="29"
              y="103"
              rx="14"
              fill="var(--paper)"
              stroke={active}
              visibility={!showResult ? 'hidden' : 'visible'}
            />
            <text y="123" fill={active} fontWeight="650" visibility={!showResult ? 'hidden' : 'visible'}>
              {status}
            </text>
          </g>
        );
      })}
      <rect x="12" y="281" width={w - 24} height="60" rx="11" stroke={mint} fill="var(--viz-green-bg)" />
      <text x={mid} y="303" fill={pale}>
        컨테이너 안의 Nginx
      </text>
      <text x={mid} y="327" fill={mint} fontWeight="700" fontSize="17">
        listen {all ? '0.0.0.0' : '127.0.0.1'}:80
      </text>
    </svg>
  );
}

export function BindingLab() {
  const [all, setAll] = useState(false);
  const [time, setTime] = useState(3);
  const [playing, setPlaying] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => {
      setReduced(media.matches);
      if (media.matches) setPlaying(false);
    };
    sync();
    media.addEventListener('change', sync);
    return () => media.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    if (!playing) return;
    let last = performance.now();
    let id: number;
    const tick = (now: number) => {
      const delta = ((now - last) * 3) / duration;
      last = now;
      setTime((value) => Math.min(3, value + delta));
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [playing]);

  useEffect(() => {
    if (time === 3) setPlaying(false);
  }, [time]);

  function start(next: boolean) {
    setAll(next);
    setTime(reduced ? 3 : 0);
    setPlaying(!reduced);
  }
  const stage = Math.floor(time);
  const explanation = [
    'curl은 호스트의 공개 포트로, wget은 컨테이너 자신의 80번으로 요청을 보냅니다.',
    '도커가 전달한 요청의 목적지는 172.20.0.3입니다. 안에서 보낸 요청은 127.0.0.1로 갑니다.',
    all
      ? '두 주소 모두 이 컨테이너의 IPv4 주소라서 Nginx가 두 요청을 받습니다.'
      : '루프백만 수신합니다. 172.20.0.3의 80번에는 요청을 받을 소켓이 없습니다.',
    all
      ? '두 요청 모두 inside를 받았습니다. 호스트에 공개한 주소는 여전히 127.0.0.1입니다.'
      : 'wget만 inside를 받았습니다. curl이 도착한 컨테이너 IP에서는 Nginx가 수신하지 않습니다.',
  ][stage];
  return (
    <figure className="dpp-figure dpp-bind" aria-label="Nginx 수신 주소에 따른 두 요청 비교">
      <div className="dpp-pick" role="group" aria-label="Nginx 수신 주소">
        <strong>Nginx의 listen</strong>
        {[false, true].map((value) => (
          <button key={String(value)} type="button" aria-pressed={all === value} onClick={() => start(value)}>
            {value ? '0.0.0.0:80' : '127.0.0.1:80'}
          </button>
        ))}
      </div>
      <BindingMap compact={false} all={all} time={time} />
      <BindingMap compact all={all} time={time} />
      <div className="dpp-player">
        <button
          type="button"
          onClick={() =>
            reduced ? setTime((stage + 1) % 4) : time === 3 ? start(all) : setPlaying(!playing)
          }
        >
          {reduced
            ? stage === 3
              ? '처음으로'
              : '다음 단계'
            : playing
              ? '일시 정지'
              : time === 3
                ? '다시 전송'
                : '이어 보기'}
        </button>
        <input
          type="range"
          min="0"
          max="3"
          step={reduced ? 1 : 0.01}
          value={time}
          aria-label="요청 진행 단계"
          aria-valuetext={phases[stage]}
          onChange={(e) => {
            setPlaying(false);
            setTime(e.currentTarget.valueAsNumber);
          }}
        />
        <span>{phases[stage]}</span>
      </div>
      <div className="dpp-explain" aria-live="polite">
        {explanation}
      </div>
      <figcaption>
        두 경우의 호스트 포트를 8080으로 고정했습니다. 두 요청의 목적지를 비교한 모형으로 실제 전송 시간과는
        다릅니다.
      </figcaption>
    </figure>
  );
}

const web = '172.20.0.3:41000';
const host = '192.0.2.10:41000';
const api = '198.51.100.8:443';
const journey = [
  ['web 출발', web, api, 'web이 임시 포트 41000에서 외부 API의 443번으로 연결을 시작합니다.'],
  [
    '호스트 통과',
    host,
    api,
    '호스트가 출발지 IP를 바꾸고 연결 정보를 기록합니다. API는 호스트 주소를 보게 됩니다.',
  ],
  ['API 응답', api, host, 'API는 요청을 보낸 192.0.2.10의 41000번으로 응답합니다.'],
  ['web 도착', api, web, '호스트가 기존 연결을 찾아 목적지를 172.20.0.3의 41000번으로 되돌립니다.'],
] as const;

export function ReturnTrip() {
  const [step, setStep] = useState(0);
  const [, from, to, message] = journey[step];
  const reply = step > 1;
  const color = reply ? mint : blue;
  return (
    <figure className="dpp-figure dpp-trip" aria-label="마스커레이드와 응답 경로">
      <div className="dpp-stages" role="group" aria-label="API 연결 단계">
        {journey.map(([label], i) => (
          <button key={label} type="button" aria-pressed={step === i} onClick={() => setStep(i)}>
            {i + 1}. {label}
          </button>
        ))}
      </div>
      <div className="dpp-journey">
        {(['image', 'switch', 'api'] as const).map((kind, i) => (
          <div key={kind}>
            <svg
              viewBox="-31 -23 62 48"
              aria-hidden="true"
              fill="none"
              strokeWidth="1.6"
              strokeLinejoin="round"
            >
              <Device kind={kind} />
            </svg>
            {['web', '호스트', '외부 API'][i]}
          </div>
        ))}
        <svg
          className="dpp-track"
          aria-hidden="true"
          width="100%"
          height="42"
          fill="none"
          stroke={color}
          strokeWidth="2"
        >
          <line x1="0" x2="100%" y1="21" y2="21" opacity=".35" />
          <line
            x1={step === 0 || step === 3 ? '0%' : '50%'}
            x2={step === 0 || step === 3 ? '50%' : '100%'}
            y1="21"
            y2="21"
          />
          {['0%', '50%', '100%'].map((x) => (
            <circle key={x} cx={x} cy="21" r="4" fill="var(--paper)" />
          ))}
        </svg>
        <div
          className="dpp-packet"
          style={{
            left: step === 0 || step === 3 ? '33.333%' : '66.667%',
            color,
          }}
        >
          <svg
            viewBox="0 0 42 30"
            width="42"
            height="30"
            fill="var(--surface)"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <g transform={reply ? 'translate(42 0) scale(-1 1)' : undefined}>
              <rect x="3" y="6" width="23" height="18" rx="3" />
              <path d="M4 8l11 8 10 -8M31 8l7 7 -7 7" fill="none" />
            </g>
          </svg>
        </div>
      </div>
      <div className="dpp-header" aria-live="polite">
        <div style={{ color: reply ? pale : color }}>
          출발지<b>{from}</b>
        </div>
        <div style={{ color: reply ? color : pale }}>
          목적지<b>{to}</b>
        </div>
      </div>
      <div className="dpp-explain">{message}</div>
      <figcaption>
        Linux 브리지의 기본 NAT 예시입니다. 출발지 포트는 충돌 없이 유지된다고 가정했습니다.
      </figcaption>
    </figure>
  );
}

export function HostScope() {
  return (
    <figure className="dpp-figure dpp-scope">
      {['-p 127.0.0.1:8080:80', '-p 8080:80'].map((rule, i) => (
        <div key={rule}>
          <b>{rule}</b>
          {['127.0.0.1', '192.0.2.10'].map((address, j) => {
            const mapped = i === 1 || j === 0;
            return (
              <span key={address}>
                {address}
                <svg
                  viewBox="0 0 100 16"
                  width="100%"
                  height="16"
                  aria-hidden="true"
                  fill="none"
                  stroke={mapped ? mint : coral}
                  strokeWidth="2"
                >
                  <path d={mapped ? 'M2 8H96m-7 -6 7 6 -7 6' : 'M2 8H40m5 -5 10 10m0 -10 -10 10'} />
                </svg>
                <strong style={{ color: mapped ? mint : coral }}>{mapped ? 'web 연결' : '매핑 없음'}</strong>
              </span>
            );
          })}
        </div>
      ))}
      <figcaption>
        같은 호스트의 두 IPv4 주소에서 8080번 매핑을 비교했습니다. 도커의 기본 설정을 가정하고 방화벽과
        라우팅은 제외했습니다.
      </figcaption>
    </figure>
  );
}
