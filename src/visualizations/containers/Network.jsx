import { useState } from 'react';
import { Canvas, Caption, Node, Route, Choices } from './Canvas';
import { bridgeRoute, portRoute } from './model';

export function Bridge() {
  const [address, chooseAddress] = useState(0),
    [different, chooseBridge] = useState(0),
    [run, send] = useState(0);
  const route = bridgeRoute(address, different);
  const local = route === 'loopback';
  const remote = route === 'bridge';

  return (
    <Canvas
      height={235}
      title="두 네트워크 네임스페이스와 veth 쌍을 연결하는 브리지"
      controls={
        <>
          <Choices
            label="web에서 접속할 주소"
            options={['localhost:5432', 'db:5432']}
            value={address}
            onChange={chooseAddress}
          />
          {!local && (
            <Choices
              label="db의 위치"
              options={['같은 브리지', '다른 브리지']}
              value={different}
              onChange={chooseBridge}
            />
          )}
          {(local || remote) && (
            <div className="actions">
              <button className="go" onClick={() => send(run + 1)}>
                경로 다시 보기
              </button>
            </div>
          )}
        </>
      }
      result={local ? 'web 안에서 연결 실패' : remote ? 'db의 5432번에 도착' : 'db 이름 조회 실패'}
      reason={
        local
          ? 'localhost는 web 자신의 루프백입니다. web에는 5432번을 듣는 프로세스가 없어 브리지까지 가지 않습니다.'
          : remote
            ? '내장 DNS가 db의 IP를 알려 줍니다. web의 eth0에서 나간 프레임이 브리지를 거쳐 db의 eth0에 닿습니다.'
            : '공유하는 네트워크가 없어서 내장 DNS에서 db를 찾지 못합니다. 요청 패킷은 아직 출발하지 않았습니다.'
      }
      note="같은 Linux 호스트의 사용자 정의 브리지입니다. 외부 DNS에 db는 없고, db는 모든 인터페이스에서 수신합니다. ARP와 응답은 생략했습니다."
    >
      {[0, 1].map((i) => (
        <g key={i}>
          <rect x={5 + 180 * i} y="5" width="150" height="116" rx="10" className="wire dash" />
          <Caption x={80 + i * 180} y={26} tone="sub">
            {i ? 'db 네임스페이스' : 'web 네임스페이스'}
          </Caption>
          <Node
            x={20 + i * 180}
            y={43}
            w={120}
            h={44}
            name={i ? 'DB · 5432' : '웹 서버 · 80'}
            info={i ? (different ? '172.21.0.3' : '172.20.0.3') : '172.20.0.2'}
            state={i && remote ? 'active' : ''}
          />
          <path d={`M${80 + i * 180} 87V173`} className="wire" />
          <Caption x={46 + i * 180} y={104}>
            eth0
          </Caption>
          <Caption x={46 + i * 180} y={145} tone="sub">
            veth
          </Caption>
          <circle cx={80 + i * 180} cy={105} r="4" fill="var(--soft)" />
          <circle cx={80 + i * 180} cy={144} r="4" fill="var(--soft)" />
        </g>
      ))}
      {different ? (
        <>
          <Node x={5} y={173} w={150} name="bridge A" />
          <Node x={185} y={173} w={150} name="bridge B" />
        </>
      ) : (
        <Node x={5} y={173} w={330} h={50} name="사용자 정의 브리지" state={remote ? 'active' : ''} />
      )}
      {(local || remote) && (
        <Route
          key={address}
          run={run}
          d={local ? 'M114 87V106H147V35H114V43' : 'M80 87V183H260V87'}
          failed={local}
        />
      )}
    </Canvas>
  );
}

export function Ports() {
  const [mode, setMode] = useState(0),
    [port, setPort] = useState(0),
    [published, publish] = useState(1),
    [run, send] = useState(0);
  const { ok, translated } = portRoute(mode, port, published);
  const outgoing = mode === 1;
  const socket = port ? '80' : '8080';
  return (
    <Canvas
      title="호스트 경계에서 주소와 포트가 바뀌는 위치"
      height={266}
      controls={
        <>
          <Choices
            label="연결을 시작하는 쪽"
            options={['외부 클라이언트', '컨테이너']}
            value={mode}
            onChange={setMode}
          />
          <Choices
            label="호스트 포트 공개"
            options={['공개 안 함', '8080:80']}
            value={published}
            onChange={publish}
          />
          {!outgoing && (
            <Choices label="외부에서 요청한 포트" options={['8080', '80']} value={port} onChange={setPort} />
          )}
          <div className="actions">
            <button onClick={() => send(run + 1)}>전송 다시 보기</button>
          </div>
        </>
      }
      result={
        outgoing
          ? '외부에 보이는 출발지 ' + translated
          : ok
            ? '도착지 ' + translated
            : '일치하는 공개 규칙 없음'
      }
      reason={
        outgoing
          ? '나갈 때 호스트가 사설 출발지 주소를 바꿉니다. 8080번 공개를 꺼도 이 연결은 가능합니다.'
          : ok
            ? '호스트의 8080번으로 들어온 요청을 web의 80번으로 전달합니다.'
            : published
              ? '80은 컨테이너 쪽 번호입니다. 호스트의 8080번을 선택해 보세요.'
              : 'web 프로세스는 실행 중이지만 호스트에 전달 규칙이 없습니다.'
      }
      note="Linux Docker Engine의 IPv4 브리지와 기본 NAT 모형입니다. 예시 주소를 쓰며 다른 수신 프로세스, 직접 라우팅, 프록시와 방화벽 차이는 제외했습니다."
    >
      <Node
        x={64}
        y={4}
        w={212}
        h={47}
        name={outgoing ? '외부 서버 · 443' : '외부 클라이언트'}
        info={outgoing ? '받은 출발지 192.0.2.10' : '목적지 192.0.2.10:' + socket}
      />
      <path className="wire" d="M170 51V104 M170 156V214" />
      <Route
        key={[mode, port, published].join()}
        run={run}
        d={outgoing ? 'M170 214V156 M170 104V51' : ok ? 'M170 51V104 M170 156V214' : 'M170 51V104'}
        failed={!ok}
      />
      <path
        d={
          outgoing
            ? 'M165 67l5-7 5 7 M165 172l5-7 5 7'
            : ok
              ? 'M165 89l5 7 5-7 M165 199l5 7 5-7'
              : 'M165 89l5 7 5-7'
        }
        fill="none"
        stroke={ok ? 'var(--tone)' : 'var(--warning)'}
        strokeWidth="2"
      />
      <Node
        x={64}
        y={104}
        w={212}
        h={52}
        name="호스트 · 192.0.2.10"
        info={outgoing ? '출발지 주소 변환' : !published ? '공개 규칙 없음' : '8080을 web의 80으로'}
        state={ok ? 'active' : 'warn'}
      />
      <Node
        x={64}
        y={214}
        w={212}
        h={46}
        name="컨테이너 web"
        info={outgoing ? '출발지 172.20.0.3' : '172.20.0.3:80에서 수신'}
      />
      <Caption x={160} y={78} anchor="end" tone="sub">
        {outgoing ? '변환 후' : '요청 포트 ' + socket}
      </Caption>
      <Caption x={180} y={184} anchor="start" tone="sub">
        {outgoing ? '변환 전' : ok ? '전달 포트 80' : '전달 안 됨'}
      </Caption>
    </Canvas>
  );
}

export function OverlayNetwork() {
  const [shared, setShared] = useState(0);
  const [run, send] = useState(0);
  return (
    <Canvas
      height={252}
      title="서로 다른 호스트의 로컬 브리지와 공유 오버레이 비교"
      controls={
        <>
          <Choices
            label="web과 db가 연결된 네트워크"
            options={['각자의 브리지', '공유 오버레이']}
            value={shared}
            onChange={setShared}
          />
          {shared === 1 && (
            <div className="actions">
              <button onClick={() => send(run + 1)}>호스트 간 전송 다시 보기</button>
            </div>
          )}
        </>
      }
      result={shared ? '호스트 사이에서 한 번 더 감싸기' : '호스트끼리만 연결된 상태'}
      reason={
        shared
          ? 'web이 보낸 프레임을 VXLAN으로 감싸 호스트 B까지 보냅니다. B는 바깥쪽 정보를 벗기고 원래 프레임을 db에 전달합니다.'
          : '물리 네트워크는 이어져 있어도 각 호스트의 브리지는 따로 동작합니다. 서로의 컨테이너 주소를 잇는 경로가 없습니다.'
      }
      note="두 호스트 모두 같은 Swarm에 참여한 예시입니다. 직접 라우팅과 별도 공개 포트는 없으며, 공유 오버레이는 개별 컨테이너도 연결할 수 있게 설정했습니다."
    >
      {[0, 1].map((i) => (
        <g key={i}>
          <rect x={5 + i * 186} y={5} width="144" height="201" rx="11" className="wire dash" />
          <Caption x={77 + i * 186} y={24} tone="sub">
            {i ? '호스트 B' : '호스트 A'}
          </Caption>
          <Node
            x={16 + i * 186}
            y={43}
            w={122}
            h={42}
            name={i ? 'db' : 'web'}
            state={shared ? 'active' : ''}
          />
          <Node
            x={16 + i * 186}
            y={110}
            w={122}
            h={42}
            name={shared ? '오버레이' : i ? '브리지 B' : '브리지 A'}
            state={shared ? 'active' : ''}
          />
          <path className="wire" d={`M${77 + i * 186} 85V110`} />
          <Caption x={77 + i * 186} y={176} tone="sub">
            {i ? '192.0.2.20' : '192.0.2.10'}
          </Caption>
        </g>
      ))}
      <path d="M77 188V222H263V188" className="wire" />
      {shared === 1 && (
        <>
          <path className="wire dash" d="M138 64H202" />
          <Route run={run} d="M77 85V96H143V222H197V96H263V85" />
          <Caption x={170} y={49} size={11} tone="accent">
            논리 연결
          </Caption>
        </>
      )}
      <Caption x={170} y={240} tone="sub">
        {shared ? '호스트 네트워크 위의 VXLAN' : '호스트 네트워크'}
      </Caption>
    </Canvas>
  );
}
