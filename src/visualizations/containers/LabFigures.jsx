import { useState } from 'react';
import { Node, Caption, Choices, Route } from './Canvas.jsx';
import { overlay } from './model.js';
import './lab-figures.css';

function LabFigure({ title, options, label, height, children, results }) {
  const [index, select] = useState(0);
  return (
    <figure className="lab-figure">
      <Choices label={label} options={options} value={index} onChange={select} />
      <div className="sheet">
        <svg role="img" aria-label={title} viewBox={`0 0 340 ${height}`}>
          {children(index)}
        </svg>
      </div>
      <figcaption aria-live="polite">{results[index]}</figcaption>
    </figure>
  );
}

export function Loader() {
  return (
    <LabFigure
      title="새 루트에서 BusyBox가 실행되기까지 커널이 여는 파일"
      height={176}
      label="새 루트에 넣은 파일"
      options={['BusyBox만', '로더 추가']}
      results={[
        '실행 파일을 연 뒤에 실패합니다. 커널이 다음으로 열어야 할 인터프리터를 찾지 못했습니다.',
        '이제 BusyBox가 실행돼 cat이 새 루트의 /etc/banner를 읽습니다.',
      ]}
    >
      {(ok) => (
        <>
          <rect x={4} y={6} width={332} height={164} rx={11} className="wire dash" />
          <Caption x={17} y={23} anchor="start" tone="sub">
            새 루트 /srv/box
          </Caption>
          <path d="M146 62H193M263 85V129H146" className="wire" />
          <Node x={16} y={40} w={130} h={45} name="/bin/busybox" info="ELF 실행 파일" state="active" />
          <Node
            x={193}
            y={40}
            w={131}
            h={45}
            name="/lib/ld-musl-…"
            info={ok ? '로더 있음' : 'ENOENT'}
            state={ok ? 'active' : 'warn'}
          />
          <Node
            x={16}
            y={107}
            w={130}
            h={45}
            name="/etc/banner"
            info={ok ? 'BOX' : '아직 읽지 못함'}
            state={ok ? 'active' : ''}
          />
          <Caption x={289} y={109} tone={ok ? 'accent' : 'warn-text'}>
            {ok ? '실행' : '중단'}
          </Caption>
          <Route key={ok} run={ok} failed={!ok} d="M146 62H193" />
          {!!ok && (
            <g className="second-hop">
              <Route run={ok} d="M263 85V129H146" />
            </g>
          )}
        </>
      )}
    </LabFigure>
  );
}

export function Lifetimes() {
  return (
    <LabFigure
      title="컨테이너 교체 전후의 이미지, 쓰기 레이어와 볼륨"
      height={183}
      label="A의 파일을 지운 다음"
      options={['삭제 직후', '재시작', '새로 만들기']}
      results={[
        'A의 쓰기 레이어가 이미지의 blue를 가립니다. 볼륨에는 별도로 green을 썼습니다.',
        '컨테이너 ID가 같으므로 삭제 표시가 남습니다. 볼륨의 green도 그대로입니다.',
        '새 컨테이너의 쓰기 레이어는 비어 있어 blue가 다시 보입니다. 같은 볼륨을 붙이면 green도 남아 있습니다.',
      ]}
    >
      {(i) => {
        const fresh = i === 2;
        const { visible, upper } = overlay(fresh ? 4 : 3);
        return (
          <>
            <Caption x={84} y={15} tone="sub">
              /app/color
            </Caption>
            <Caption x={255} y={15} tone="sub">
              /data/color
            </Caption>
            <path d="M84 135V120M84 82V67M255 135V67" className="wire" />
            <Node x={14} y={135} w={140} name="이미지 · blue" />
            <Node x={185} y={135} w={140} name="볼륨 · green" state="active" />
            <Node x={14} y={27} w={140} name={visible} state={fresh ? 'active' : 'warn'} />
            <Node x={185} y={27} w={140} name="green" state="active" />
            <g key={fresh ? 'new' : 'same'} className="arrive">
              <Node x={14} y={82} w={140} h={38} name={upper} state={fresh ? '' : 'warn'} />
            </g>
            <Caption x={293} y={100} tone="sub">
              마운트
            </Caption>
            <Route
              key={'file' + i}
              run={i}
              failed={!fresh}
              d={fresh ? 'M84 135V126H6V75H84V67' : 'M84 135V120'}
            />
            <Route key={'volume' + i} run={i} d="M255 135V67" />
          </>
        );
      }}
    </LabFigure>
  );
}

export function DnsProbe() {
  return (
    <LabFigure
      title="db를 브리지에서 분리하면 이름 조회와 TCP 연결 중 어느 쪽이 멈추는가"
      height={154}
      label="db의 네트워크"
      options={['연결됨', 'disconnect', '다시 연결']}
      results={[
        'nslookup 응답과 db의 eth0 주소가 같습니다. wget은 이 주소의 5432번으로 연결합니다.',
        'db의 주소를 얻지 못했습니다. 이 시점에는 아직 TCP로 5432번에 연결을 시도할 수 없습니다.',
        'db 별칭을 다시 등록했습니다. 배정받는 IP가 바뀌더라도 새로 조회한 주소로 접속할 수 있습니다.',
      ]}
    >
      {(i) => {
        const off = i === 1;
        return (
          <>
            <Caption x={55} y={16} tone="sub">
              web
            </Caption>
            <Caption x={268} y={16} tone="sub">
              Docker DNS
            </Caption>
            <Node x={5} y={32} w={100} h={46} name="nslookup" info="db" state="active" />
            <Node
              x={200}
              y={32}
              w={135}
              h={46}
              name={off ? '주소 없음' : '172.20.0.3'}
              info={off ? '조회 실패' : '예시 응답'}
              state={off ? 'warn' : 'active'}
            />
            <Node x={5} y={99} w={100} h={46} name="wget" info={off ? '대기' : '접속 시도'} />
            <Node
              x={200}
              y={99}
              w={135}
              h={46}
              name="db · 5432"
              info={off ? '요청 없음' : 'db-ok'}
              state={off ? '' : 'active'}
            />
            <Caption x={152} y={40} tone="sub">
              질의
            </Caption>
            <Caption x={152} y={107} tone="sub">
              TCP
            </Caption>
            <Route key={i} run={i} d="M105 55H200" failed={off} />
            <path d="M105 122H200" className="wire dash" />
            {!off && (
              <g className="second-hop">
                <Route key={'req' + i} run={i} d="M105 122H200" />
              </g>
            )}
          </>
        );
      }}
    </LabFigure>
  );
}

export function PortPair() {
  return (
    <LabFigure
      title="각기 다른 두 호스트 포트가 각 컨테이너의 80번에 연결되는 과정"
      height={170}
      label="curl로 요청할 포트"
      options={['8080', '8081']}
      results={[
        '첫 번째 규칙이 ln-site의 80번으로 전달합니다. 응답 본문은 first입니다.',
        '목적지 포트만 바꾸면 ln-other의 80번에 도착합니다. 응답은 second입니다.',
      ]}
    >
      {(i) => (
        <>
          <Caption x={66} y={15} tone="sub">
            호스트 · 127.0.0.1
          </Caption>
          <Caption x={265} y={15} tone="sub">
            컨테이너
          </Caption>
          {[8080, 8081].map((port, j) => {
            const y = 34 + j * 72;
            return (
              <g key={port}>
                <Node x={9} y={y} h={49} w={114} name={port} state={i === j ? 'active' : ''} />
                <Node
                  x={197}
                  y={y}
                  h={49}
                  w={134}
                  name={j ? 'ln-other · 80' : 'ln-site · 80'}
                  info={j ? 'second' : 'first'}
                  state={i === j ? 'active' : ''}
                />
                <path d={`M123 ${y + 24}H197`} className="wire" />
                {i === j && <Route run={i} d={`M123 ${y + 24}H197`} />}
              </g>
            );
          })}
        </>
      )}
    </LabFigure>
  );
}
