import { useEffect, useRef, useState } from 'react';
import './lab.css';

// A run captures one complete command. Seeking changes only the view.
// The next command starts with the preceding command's committed result.
export function useTrace(create, first) {
  const [model] = useState(create);
  const [frames, setFrames] = useState(() => first(model));
  const [index, seek] = useState(0);
  const [playing, play] = useState(false);
  const [speed, setSpeed] = useState(1);
  const last = frames.length - 1;
  const frame = frames[index];
  useEffect(() => {
    if (!playing) return;
    if (index === last) {
      play(false);
      return;
    }
    const timer = setTimeout(() => seek(index + 1), (1000 * (frame.hold || 1)) / speed);
    return () => clearTimeout(timer);
  }, [frames, index, playing, speed]);
  function run(next, auto = true) {
    setFrames(next);
    seek(0);
    play(auto && next.length > 1);
  }
  function go(n) {
    play(false);
    seek(Math.max(0, Math.min(last, n)));
  }
  return {
    model,
    frame,
    run,
    index,
    last,
    speed,
    setSpeed,
    go,
    playing,
    toggle: () => {
      if (index === last) seek(0);
      play(!playing);
    },
  };
}

export function Player({ trace: t, children, tools, stats, caption, guide }) {
  const board = useRef(null);
  useEffect(() => {
    const box = board.current,
      focus = box.querySelector('[data-focus=true]');
    if (!focus) return;
    const a = box.getBoundingClientRect(),
      b = focus.getBoundingClientRect();
    if (b.left < a.left || b.right > a.right)
      box.scrollLeft += b.left - a.left - (a.width - b.width) / 2;
  }, [t.frame]);
  return (
    <div className="lab">
      <div className="tools">{tools}</div>
      <div className="stats">
        {Object.entries(stats).map(([key, value]) => (
          <span key={key}>
            {key}
            <b>{value}</b>
          </span>
        ))}
      </div>
      <div className="board" ref={board} tabIndex="0" role="region" aria-label="실험 상태">
        {children}
      </div>
      <div className="explain" aria-live="polite">
        <strong>{caption}</strong> {guide}
      </div>
      <div className="transport">
        <button disabled={!t.index} onClick={() => t.go(t.index - 1)}>
          이전
        </button>
        <button className="primary" disabled={!t.last} onClick={t.toggle}>
          {t.playing ? '일시 정지' : t.index === t.last ? '다시 보기' : '재생'}
        </button>
        <button disabled={t.index === t.last} onClick={() => t.go(t.index + 1)}>
          다음
        </button>
        <input
          aria-label="단계 이동"
          type="range"
          min="0"
          max={t.last}
          value={t.index}
          disabled={!t.last}
          onChange={(e) => t.go(+e.target.value)}
        />
        <output>
          {t.index + 1} / {t.last + 1}
        </output>
        <select
          aria-label="재생 속도"
          value={t.speed}
          onChange={(e) => t.setSpeed(+e.target.value)}
        >
          {[0.5, 1, 1.5, 2, 4].map((n) => (
            <option value={n} key={n}>
              {n}×
            </option>
          ))}
        </select>
        <button onClick={() => t.go(t.last)}>끝으로</button>
      </div>
    </div>
  );
}

export function Switch({ items, value, onChange }) {
  return (
    <div className="switch">
      {items.map((item) => (
        <button key={item} aria-pressed={item === value} onClick={() => onChange(item)}>
          {item}
        </button>
      ))}
    </div>
  );
}

export function Meter({ label, value, max, text }) {
  return (
    <div className="meter">
      <span>{label}</span>
      <div>
        <i style={{ width: (100 * value) / (max || 1) + '%' }} />
      </div>
      <b>{text ?? value}</b>
    </div>
  );
}
