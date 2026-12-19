import { useState } from 'react';
import './prometheus.css';

const readings = [20, 21, 24, 22, 23];
const times = ['10:00', '10:30', '11:00', '11:30', '12:00'];
const y = (degree: number) => 151 - (degree - 20) * 25;
const blue = 'var(--tone)';
const amber = 'var(--viz-orange)';

function Thermometer({ temperature }: { temperature: number }) {
  return (
    <g transform="translate(24 0)" strokeLinecap="round">
      <path
        d="M-10 166V32a10 10 0 0 1 20 0v134a19 19 0 1 1-20 0Z"
        fill="var(--viz-slate)"
        stroke="var(--soft)"
        strokeWidth="1.8"
      />
      <path d="M-5 39v-7q0-5 5-5" stroke="#fff" opacity=".6" fill="none" strokeWidth="2" />
      {Array.from({ length: 11 }, (_, i) => (
        <path key={i} d={`M14 ${38.5 + i * 12.5}h${i % 2 ? 9 : 4}`} stroke="var(--soft)" />
      ))}
      <rect x="-5" y="42" width="10" height="140" rx="5" fill="var(--paper)" />
      <rect
        className="pt-column"
        x="-5"
        y={y(temperature)}
        width="10"
        height={182 - y(temperature)}
        rx="5"
        fill={blue}
      />
      <circle cy="182" r="13" fill={blue} />
      <path d="M-8 182q0-6 6-8" fill="none" stroke="#e2f4ff" strokeWidth="3" />
      <text y="222" fill={blue} fontSize="16" fontWeight="700">
        {temperature}°C
      </text>
    </g>
  );
}

function TemperaturePlot({ start, end, compact }: { start: number; end: number; compact: boolean }) {
  const width = compact ? 320 : 645;
  const x = (index: number) => width - 27 - (4 - index) * (compact ? 54 : 130);
  const points = readings.map((v, i) => `${x(i)},${y(v)}`).join(' ');
  return (
    <svg
      className={compact ? 'pt-narrow' : 'pt-wide'}
      aria-hidden="true"
      viewBox={`0 0 ${width} 235`}
      fill="var(--soft)"
      textAnchor="middle"
      fontSize={compact ? 14 : 16}
    >
      <Thermometer temperature={readings[end]} />
      {[20, 21, 22, 23, 24].map((v) => (
        <path key={v} d={`M49 ${y(v)}H${width - 7}`} stroke="var(--line)" strokeDasharray="2 4" />
      ))}
      <rect
        className="pt-band"
        x={x(start)}
        width={x(end) - x(start)}
        y="10"
        height="178"
        fill={blue}
        opacity=".12"
      />
      {[start, end].map((index, i) => (
        <g key={i} className="pt-edge" style={{ transform: `translateX(${x(index)}px)` }}>
          <path
            d="M0 10V188"
            stroke={i ? blue : amber}
            strokeWidth="2"
            strokeDasharray={i ? undefined : '5 4'}
          />
          <rect x="-22" y="177" width="44" height="23" rx="5" fill={i ? blue : amber} />
          <text fill="var(--paper)" y="194" fontWeight="700">
            {i ? '포함' : '제외'}
          </text>
        </g>
      ))}
      <polyline points={points} stroke="var(--viz-wire)" strokeWidth="2" fill="none" />
      {readings.map((v, i) => {
        const included = i > start && i <= end;
        const color = included ? blue : i === start ? amber : 'var(--soft)';
        return (
          <g key={i} transform={`translate(${x(i)} 0)`} fill={color}>
            <circle className="pt-halo" cy={y(v)} r="14" opacity={included ? 0.24 : 0} />
            <circle cy={y(v)} r="6.5" fill={included ? color : 'var(--paper)'} stroke={color} strokeWidth="2.5" />
            <text
              y={y(v) + (i === 1 || i === 3 ? 30 : -15)}
              stroke="var(--paper)"
              strokeWidth="5"
              paintOrder="stroke"
              fontSize={compact ? 16 : 18}
              fontWeight="700"
            >
              {v}°
            </text>
            <text y="222">{times[i]}</text>
          </g>
        );
      })}
    </svg>
  );
}

export default function TemperatureWindow() {
  const [end, setEnd] = useState(4);
  const [span, setSpan] = useState(1);
  const start = end - span;
  const selected = readings.slice(start + 1, end + 1);
  const mean = selected.reduce((sum, v) => sum + v, 0) / selected.length;
  return (
    <figure className="pt-figure pt-window" aria-label="A 방 온도 조회">
      <div className="pt-controls">
        <div role="group" aria-label="평가 시각">
          <strong>평가 시각</strong>
          {[2, 3, 4].map((i) => (
            <button key={i} type="button" aria-pressed={i === end} onClick={() => setEnd(i)}>
              {times[i]}
            </button>
          ))}
        </div>
        <div role="group" aria-label="조회 범위">
          <strong>조회 범위</strong>
          {[1, 2].map((i) => (
            <button key={i} type="button" aria-pressed={i === span} onClick={() => setSpan(i)}>
              {i === 1 ? '30분' : '1시간'}
            </button>
          ))}
        </div>
      </div>
      <TemperaturePlot start={start} end={end} compact={false} />
      <TemperaturePlot start={start} end={end} compact />
      <div aria-live="polite" aria-atomic="true" className="pt-result">
        <span>
          {times[start]} 제외 · {times[end]} 포함
        </span>
        <strong>
          <span className="pt-accessible">
            {selected.map((v, i) => times[start + 1 + i] + ' ' + v + '도').join(', ')}.{' '}
          </span>
          {selected.length}개 · 평균 {mean}°C
        </strong>
      </div>
      <figcaption>
        온도계는 평가 시각의 온도입니다. A 방에서 측정한 다섯 점 중 파란색으로 채운 점만 계산에 들어갑니다.
      </figcaption>
    </figure>
  );
}
