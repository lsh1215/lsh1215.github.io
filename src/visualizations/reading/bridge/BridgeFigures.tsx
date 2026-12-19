import { useState } from 'react';
import './bridge.css';

function Loopback({ db, active }: { db: boolean; active: boolean }) {
  const color = db ? 'var(--viz-green)' : 'var(--viz-blue)';
  return (
    <svg
      viewBox="0 0 290 121"
      aria-hidden="true"
      strokeLinejoin="round"
      strokeLinecap="round"
      fill="none"
      textAnchor="middle"
    >
      <rect
        x="1"
        y="1"
        width="288"
        height="119"
        rx="13"
        fill={db ? 'var(--viz-green-bg)' : 'var(--viz-blue-bg)'}
        stroke={color}
        strokeDasharray="4 4"
      />
      <text x="18" y="24" textAnchor="start" fill={color} fontWeight="680" fontSize="16">
        {db ? 'db' : 'web'}
      </text>
      <text x="272" y="24" textAnchor="end" fill="var(--soft)" fontSize="14">
        net:[{db ? '4026533912' : '4026533642'}]
      </text>
      <rect x="181" y="39" width="97" height="65" rx="8" fill="var(--paper)" stroke="var(--viz-wire)" />
      <text x="229" y="64" fill="var(--soft)" fontSize="14">
        {db ? 'httpd' : 'Nginx'}
      </text>
      <text x="229" y="88" fill="var(--ink)" fontSize="18" fontWeight="620">
        {db ? '5432' : '80'}
      </text>
      <g opacity={active ? 1 : 0.42}>
        <path d="M85 72H99a20 20 0 1 1 40 0a20 20 0 0 1-40 0M139 72H173" stroke={color} strokeWidth="2" />
        <path d="M111 46l8 6-8 6" stroke={color} strokeWidth="2" />
        <text x="119" y="77" fill="var(--ink)" fontSize="15">
          lo
        </text>
      </g>
      {active && (
        <g key="request" className="brg-wget">
          <rect x="13" y="51" width="72" height="42" rx="8" fill="var(--viz-blue-bg)" stroke={color} />
          <text x="49" y="77" fill="var(--ink)" fontSize="16" fontWeight="600">
            wget
          </text>
          <path
            d={db ? 'M166 65L174 72L166 79' : 'M158 65L172 79M158 79L172 65'}
            stroke={db ? color : 'var(--viz-red)'}
            strokeWidth="3"
          />
        </g>
      )}
    </svg>
  );
}

export function Localhost() {
  const [shared, share] = useState(false);
  return (
    <figure className="brg-figure brg-local" data-shared={shared}>
      <strong>네임스페이스별 127.0.0.1:5432 접속 결과</strong>
      <div className="brg-tabs" role="group" aria-label="wget을 실행할 컨테이너">
        <button type="button" aria-pressed={!shared} onClick={() => share(false)}>
          web
        </button>
        <button type="button" aria-pressed={shared} onClick={() => share(true)}>
          db와 네트워크를 공유한 컨테이너
        </button>
      </div>
      <div className="brg-namespaces">
        <Loopback db={false} active={!shared} />
        <Loopback db active={shared} />
      </div>
      <figcaption aria-live="polite">
        {shared
          ? '세 번째 컨테이너에서 실행한 wget과 db의 httpd는 같은 lo를 씁니다. 5432번에서 db-ok가 돌아옵니다.'
          : 'wget이 쓰는 lo는 web에 있습니다. 여기서는 80번만 열려 있어 5432번 연결을 거절합니다.'}
      </figcaption>
    </figure>
  );
}

export function RouteMatch() {
  return (
    <figure className="brg-figure brg-route">
      <strong>eth0의 라우팅 범위와 목적지 IP</strong>
      <div className="brg-octets">
        {['경로', '목적지'].map((label, i) => (
          <div key={label}>
            <span>{label}</span>
            {['172', '20', '0', i === 0 ? '0' : '3'].map((n, idx) => (
              <b key={idx}>{n}</b>
            ))}
            <span>{i === 0 ? '/16' : ''}</span>
          </div>
        ))}
        <div>
          <span />
          <span className="brg-bits">앞 16비트</span>
        </div>
      </div>
      <figcaption>
        한 칸은 8비트입니다. 이 경로에서는 앞 두 칸이 모두 일치하므로 뒤의 두 칸에 어떤 값이 들어가도 범위에
        속합니다.
      </figcaption>
    </figure>
  );
}

export function AfterDisconnect() {
  const [off, disconnect] = useState(false);
  const color = off ? 'var(--viz-red)' : 'var(--viz-green)';
  return (
    <figure className="brg-figure brg-disconnect" data-off={off}>
      <strong>db의 브리지 연결만 바꾸기</strong>
      <div className="brg-tabs" role="group" aria-label="db와 브리지 연결 상태">
        <button type="button" aria-pressed={!off} onClick={() => disconnect(false)}>
          연결
        </button>
        <button type="button" aria-pressed={off} onClick={() => disconnect(true)}>
          분리
        </button>
      </div>
      <div className="brg-tests">
        <svg
          viewBox="0 0 305 159"
          aria-hidden="true"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          textAnchor="middle"
        >
          <rect
            x="152"
            y="2"
            width="151"
            height="155"
            rx="15"
            fill="var(--viz-green-bg)"
            stroke="var(--viz-green)"
            strokeDasharray="5 4"
          />
          <text x="226" y="26" fill="var(--viz-green)" fontSize="16">
            db
          </text>
          <rect x="181" y="48" width="94" height="44" rx="9" fill="var(--viz-green-bg)" stroke="var(--viz-green)" />
          <text x="228" y="76" fill="var(--ink)" fontSize="17">
            5432
          </text>
          <path d="M248 93v19a20 20 0 0 1-40 0V98m-6 7 6-7 6 7" stroke="var(--viz-green)" strokeWidth="2.5" />
          <text x="228" y="121" fontSize="15" fill="var(--viz-green)">
            lo
          </text>
          <path d="M6 54L12 46H76L82 54V93H6Z" fill="var(--viz-slate)" stroke="var(--viz-wire)" />
          <path d="M6 54H82M15 86h4m6 0h4" stroke="var(--viz-blue)" strokeWidth="2" />
          <text x="44" y="75" fill="var(--ink)" fontSize="15">
            브리지
          </text>
          <g stroke={color} strokeWidth="2">
            <path d="M82 70H102M150 70H180" />
            <g className="brg-plug">
              <path d="M99 70h18m13-4h5m-5 8h5" />
              <path d="M115 61h15v18h-15Z" fill="var(--viz-slate)" />
            </g>
            <g className="brg-socket">
              <path d="M150 70h-5" />
              <path d="M136 61h13v18h-13Z" fill="var(--viz-slate)" />
            </g>
          </g>
          <text x="76" y="122" fontSize="14" fill={color}>
            {off ? '연결 끊김' : '연결됨'}
          </text>
        </svg>
        <div aria-live="polite">
          <p>
            web에서 db 이름 조회
            <b style={{ color }}>{off ? '주소 없음' : '주소 확인'}</b>
          </p>
          <p>
            db에서 127.0.0.1:5432 접속<b>db-ok</b>
          </p>
        </div>
      </div>
      <figcaption>
        {off
          ? 'web이 쓸 수 있는 db 별칭이 사라졌습니다. db의 lo와 httpd는 그대로 남습니다.'
          : '두 컨테이너가 같은 브리지에 연결돼 있습니다. db는 이 네트워크에 등록한 별칭입니다.'}
      </figcaption>
    </figure>
  );
}

export function Vxlan() {
  return (
    <figure className="brg-figure brg-vxlan">
      <strong>호스트 B에서 벗겨 내는 부분</strong>
      <div className="brg-outer">
        <div>
          바깥쪽 IP 목적지 <b>호스트 B</b>
        </div>
        <div className="brg-wrapper">
          UDP · VXLAN
          <div className="brg-inner">
            안쪽 이더넷 프레임 <b>db의 MAC 주소</b>
          </div>
        </div>
      </div>
      <figcaption>
        호스트 B에서 바깥쪽 헤더를 벗기면 안쪽 프레임의 목적지가 보입니다. 전달에 쓰는 필드만 표시했습니다.
      </figcaption>
    </figure>
  );
}
