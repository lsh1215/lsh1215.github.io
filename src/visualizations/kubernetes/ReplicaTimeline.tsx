import { useState } from 'react';
import { replicas } from '../containers/model.js';
import './replica-timeline.css';

const phases = ['처음', 'P1 삭제', '생성 직후', '준비 완료'];

function Slot({ status, name }: { status: 'empty' | 'starting' | 'ready'; name: string }) {
  return (
    <span className={status}>
      <svg
        viewBox="0 0 32 34"
        aria-hidden="true"
        fill="none"
        stroke="currentColor"
        strokeLinejoin="round"
        strokeWidth="1.5"
      >
        {status === 'empty' ? (
          <path strokeDasharray="3 2" d="M2 10 16 3 30 10V25L16 32 2 25Z" />
        ) : (
          <>
            <path fill="currentColor" fillOpacity=".08" d="M2 10 16 3 30 10V25L16 32 2 25Z" />
            <path fill="currentColor" fillOpacity=".18" d="M2 10 16 3 30 10 16 17Z" />
            <path d="M16 17V32M9 6.5 23 13.5V19" />
            {status === 'starting' && (
              <circle cx="24" cy="25" r="6" strokeDasharray="27 10" fill="var(--paper)" />
            )}
          </>
        )}
      </svg>
      {name}
    </span>
  );
}

export default function ReplicaTimeline() {
  const [target, setTarget] = useState(2);
  const [step, setStep] = useState(2);
  const { actual, ready, missing } = replicas(target, step);
  const notes = [
    target === 2 ? '두 Pod가 모두 요청을 받습니다.' : '목표만 3으로 바꾸고 아직 새 Pod를 만들기 전입니다.',
    'P2만 남았습니다. ReplicaSet이 ' + missing + '개를 더 만들어야 합니다.',
    '이미 ' + actual + '개가 있으므로 추가 생성은 끝났습니다. 아직 P2만 주문을 받습니다.',
    '새 Pod도 준비 검사를 통과했습니다. 이제 ' + ready + '개가 주문을 받습니다.',
  ];
  return (
    <figure className="replica-trace">
      <div role="group" aria-label="목표 복제본 수">
        <strong>복제본 수를 바꾸면</strong>
        {[2, 3].map((n) => (
          <button key={n} type="button" aria-pressed={target === n} onClick={() => setTarget(n)}>
            목표 {n}개
          </button>
        ))}
      </div>
      <div className="trace-labels" aria-hidden="true">
        <span>시점</span>
        <span>Pod</span>
        <span>현재</span>
        <span>Ready</span>
      </div>
      {phases.map((label, i) => {
        const phase = replicas(target, i);
        return (
          <button
            type="button"
            className="trace-line"
            key={label}
            aria-pressed={i === step}
            onClick={() => setStep(i)}
            aria-label={label + ', 현재 ' + phase.actual + '개, 준비 완료 ' + phase.ready + '개'}
          >
            <span>{label}</span>
            <span className="trace-slots">
              <Slot status="ready" name="P2" />
              {Array.from({ length: target - 1 }, (_, j) => {
                const state = j + 1 >= phase.actual ? 'empty' : j + 1 >= phase.ready ? 'starting' : 'ready';
                return (
                  <Slot
                    key={j}
                    status={state}
                    name={state === 'empty' ? '빈자리' : i === 0 ? 'P1' : 'P' + (3 + j)}
                  />
                );
              })}
            </span>
            <span>{phase.actual}</span>
            <span>{phase.ready}</span>
          </button>
        );
      })}
      <figcaption aria-live="polite">
        <strong>{phases[step]}</strong> {notes[step]}
      </figcaption>
    </figure>
  );
}
