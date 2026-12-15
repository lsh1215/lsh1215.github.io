import { useState } from 'react';
import './prometheus.css';

const steps = ['수집 완료', '강제 종료', '재시작'];
const recent = [24, 22, 23];
const time = ['11:00', '11:30', '12:00'];

function MemoryIcon({ disk }: { disk: boolean }) {
  return (
    <svg
      width="45"
      height="38"
      viewBox="0 0 52 44"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinejoin="round"
      fill="none"
      aria-hidden="true"
    >
      {disk ? (
        <>
          <path d="M3 24 11 6h30l8 18v13H3Z" fill="#253342" />
          <path d="M3 24h46M9 30h5m4 0h4M39 30h4" />
          <ellipse cx="26" cy="15" rx="10" ry="5" />
          <ellipse cx="26" cy="15" rx="3" ry="1.5" fill="currentColor" />
        </>
      ) : (
        <>
          <path d="M2 8h48v24H30v-3h-5v3H2Z" fill="#213242" />
          {[6, 20, 34].map((x) => (
            <rect key={x} x={x} y="13" width="11" height="11" rx="1" />
          ))}
          <path d="M5 33v4m5-4v4m5-4v4m5-4v4m13-4v4m5-4v4m5-4v4m5-4v4" />
        </>
      )}
    </svg>
  );
}

export function ReplayLog() {
  const [step, change] = useState(0);
  const description = [
    '23도를 기록한 직후입니다. 프로세스가 갑자기 멈추면 어디에 값이 남을까요?',
    '메모리의 세 점은 사라졌습니다. 디스크에는 세 점을 다시 만들 수 있는 로그가 남았습니다.',
    '재시작하면서 WAL에서 읽은 세 점을 시간순으로 Head에 복원했습니다.',
  ];
  return (
    <figure className="pt-figure pt-replay" data-step={step} aria-label="A 방의 최근 샘플 복구">
      <div role="group" aria-label="프로세스 상태" className="pt-steps">
        {steps.map((label, i) => (
          <button key={label} type="button" aria-pressed={i === step} onClick={() => change(i)}>
            {label}
          </button>
        ))}
      </div>
      <div className="pt-records" aria-hidden="true">
        <div className="pt-device">
          <MemoryIcon disk={false} />
          <b>Head</b>
        </div>
        {recent.map((value, i) => (
          <div key={i} className="pt-slot">
            {step === 1 ? (
              '비움'
            ) : (
              <div key={step} className="pt-sample" style={{ animationDelay: `${i * 0.24}s` }}>
                <small>{time[i]}</small>
                <b>{value}°</b>
              </div>
            )}
          </div>
        ))}
        <div className="pt-device">
          <MemoryIcon disk />
          <b>WAL</b>
        </div>
        {recent.map((value, i) => (
          <div key={i} className="pt-log">
            {step === 2 && (
              <svg
                width="16"
                height="28"
                viewBox="0 0 16 28"
                stroke="currentColor"
                fill="none"
                strokeWidth="2"
              >
                <path d="M8 26V3M2 9l6-6 6 6" />
              </svg>
            )}
            <small>{time[i]}</small>
            <b>{value}°</b>
          </div>
        ))}
      </div>
      <div aria-live="polite">{description[step]}</div>
      <figcaption>
        아직 Head의 메모리에만 있는 청크와 디스크에 기록을 마친 WAL을 보여 줍니다. 체크포인트와 디스크에 따로
        저장한 Head 청크는 생략했습니다.
      </figcaption>
    </figure>
  );
}

export function TestTimes() {
  return (
    <figure className="pt-figure pt-eval">
      <div className="pt-axis">
        <b>평가 시각</b>
        {time.map((t, i) => (
          <div key={t}>
            <b>{t}</b>
            <small>{['1h', '1h30m', '2h'][i]}</small>
          </div>
        ))}
        {[2, 1].map((end) => (
          <div className="pt-eval-row" key={end}>
            <b>{end === 2 ? '2h' : '1h30m'}</b>
            {recent.map((v, i) => (
              <div key={i} data-pos={i === end ? 'end' : i === end - 1 ? 'start' : 'outside'}>
                <span>{v}°</span>
                <small>{i === end ? '포함' : i === end - 1 ? '제외' : '범위 밖'}</small>
              </div>
            ))}
          </div>
        ))}
      </div>
      <figcaption>
        두 테스트에서 조회 범위는 모두 30분입니다. 평가 시각을 앞당기면 11시 30분의 22도가 왼쪽 끝에서 오른쪽
        끝으로 바뀌어 계산에 들어갑니다.
      </figcaption>
    </figure>
  );
}

export function DeltaBits() {
  return (
    <figure className="pt-figure pt-bits">
      {[0, 1].map((delay) => {
        const bits = delay ? '10' + (delay * 1000).toString(2).padStart(14, '0') : '0';
        return (
          <div className="pt-encoded" key={delay}>
            <div>
              <b>11:00:0{delay}</b>
              <span>간격 차이 {delay * 1000}ms</span>
              <strong>{bits.length}비트</strong>
            </div>
            <div aria-label={delay ? '제어 비트 2개와 간격 차이 14비트' : '간격이 같음을 나타내는 0 한 비트'}>
              {[...bits].map((bit, i) => (
                <span key={i} data-control={i < 2}>
                  {bit}
                </span>
              ))}
            </div>
          </div>
        );
      })}
      <figcaption>
        파란 칸은 기록 형식을 알려 주는 비트입니다. 같은 청크에 세 점이 있을 때 세 번째 시각을 기록하는 부분만
        비교했습니다. 온도 값은 별도로 압축합니다.
      </figcaption>
    </figure>
  );
}
