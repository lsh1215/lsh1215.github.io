import { useState } from 'react';
import { Canvas, Caption, Node, Choices } from './Canvas';
import { replicas, endpoints } from './model';

export function Recovery() {
  const [phase, set] = useState(0),
    [extra, scale] = useState(0);
  const desired = extra + 2;
  const { actual, ready, missing } = replicas(desired, phase);
  const pods = ['A', phase === 0 ? 'B' : 'C', 'D'];
  return (
    <Canvas
      title="ReplicaSet이 목표 개수와 현재 Pod 수의 차이를 좁히는 과정"
      controls={
        <>
          <Choices label="목표 복제본 수" options={['2개', '3개']} value={extra} onChange={scale} />
          <div className="actions">
            <button disabled={phase === 0} onClick={() => set(phase - 1)}>
              이전
            </button>
            <button className="go" onClick={() => set((phase + 1) % 4)}>
              {['Pod B 삭제', '부족한 Pod 생성', '준비 완료', '처음부터'][phase]}
            </button>
          </div>
        </>
      }
      result={'현재 ' + actual + '개 · 준비 완료 ' + ready + '개'}
      reason={
        [
          missing
            ? '새 목표보다 하나 부족합니다. B까지 사라지면 몇 개를 만들어야 할까요?'
            : 'A와 B가 모두 준비됐습니다. B를 삭제하면 목표 수치도 바뀔까요?',
          `B를 삭제한 뒤 목표보다 ${missing}개 부족합니다. ReplicaSet이 새 Pod를 요청합니다.`,
          '목표 수를 채웠지만 새 Pod의 준비 검사는 아직 끝나지 않았습니다.',
          '새 Pod도 요청을 받을 수 있습니다. 기존 B와는 다른 UID를 가집니다.',
        ][phase]
      }
      note="하나의 Deployment와 안정된 버전의 ReplicaSet만 표시합니다. B의 삭제는 완료됐으며 종료 대기, 배치 지연과 재시도는 생략했습니다. 목표를 바꾸면 같은 시점의 결과를 비교합니다."
    >
      <Node x={84} y={4} w={172} name={'Deployment · ' + desired + '개'} state="active" />
      <path className="wire" d="M170 44V80M170 128V150H60V176M170 150V176M170 150H280V176" />
      <Node
        x={84}
        y={80}
        w={172}
        h={48}
        name="ReplicaSet"
        info={missing ? missing + '개 부족' : '목표 수 일치'}
        state={missing ? 'warn' : 'active'}
      />
      {pods.map((name, i) => (
        <g key={name + phase} className={i && phase === 2 ? 'arrive' : ''}>
          <Node
            x={10 + i * 110}
            y={176}
            w={100}
            h={56}
            state={i < ready ? 'active' : i < actual ? 'warn' : ''}
            name={i < actual ? 'Pod ' + name : i < desired ? '빈자리' : '미사용'}
            info={i < ready ? 'Ready' : i < actual ? '준비 중' : i < desired ? '생성 필요' : '범위 밖'}
          />
        </g>
      ))}
    </Canvas>
  );
}
export function Service() {
  const [label, select] = useState(1),
    [ready, mark] = useState(1);
  const targets = endpoints(label, ready);
  return (
    <Canvas
      title="Service가 레이블과 준비 상태에 따라 새 연결을 보낼 수 있는 Pod"
      controls={
        <>
          <Choices label="Pod B의 레이블" options={['app=job', 'app=web']} value={label} onChange={select} />
          <Choices label="Pod B의 준비 상태" options={['준비 중', 'Ready']} value={ready} onChange={mark} />
        </>
      }
      result={'새 연결 후보 · ' + targets.map((t) => 'Pod ' + t).join(', ')}
      reason={
        !label
          ? 'B는 선택 조건과 달라 이 Service의 EndpointSlice에서 빠집니다. Ready여도 선택되지 않습니다.'
          : !ready
            ? 'B의 주소는 목록에 있지만 ready가 false라 새 연결 후보에서는 빠집니다.'
            : '두 Pod가 모두 일치하고 준비됐습니다. 한 연결은 이 중 한 곳으로 전달됩니다.'
      }
      note="일반 ClusterIP Service의 기본 동작입니다. 갱신을 마친 뒤의 새 TCP 연결만 다루고, 종료 중인 Pod와 특별한 트래픽 정책은 생략합니다."
    >
      <Node x={73} y={5} w={194} h={48} name="Service · web:80" info="선택 조건 app=web" state="active" />
      <path className="wire" d="M170 53V62H18V96M170 62H322V96" />
      <Caption x={170} y={80} tone="sub">
        EndpointSlice에 기록된 주소
      </Caption>
      {[0, 1].map((i) => {
        const x = 85 + 170 * i,
          active = targets.includes(i ? 'B' : 'A');
        return (
          <g key={i}>
            <path d={`M${x} 143V181`} className="wire dash" />
            <Node
              x={x - 76}
              y={96}
              w={152}
              h={47}
              state={active ? 'active' : label ? 'warn' : ''}
              name={!i || label ? '10.1.0.' + (i + 4) + ':8080' : '목록에 없음'}
              info={!i || label ? 'ready = ' + (!i || !!ready) : undefined}
            />
            {active && <path d={`M${x} 143V181`} stroke="var(--tone)" strokeWidth="2.5" />}
            <Node
              x={x - 76}
              y={181}
              w={152}
              h={54}
              name={'Pod ' + (i ? 'B' : 'A')}
              info={(!i || label ? 'app=web' : 'app=job') + ' · ' + (!i || ready ? 'Ready' : '준비 중')}
              state={active ? 'active' : ''}
            />
          </g>
        );
      })}
    </Canvas>
  );
}
