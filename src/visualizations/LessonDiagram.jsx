import PlaybackSpeed from './PlaybackSpeed';
import { createElement, useEffect, useId, useMemo, useLayoutEffect, useRef, useState } from 'react';
import { scenes, changeOption } from './scenes/index.js';
import { palette } from './scenes/drawing.js';
import './lesson.css';

function Text({ value }) {
  return value.split('**').map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : part));
}

function Arrow({ back = false }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 20 20"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={back ? 'M16 10H4l5 5m-5-5 5-5' : 'M4 10h12l-5 5m5-5-5-5'} />
    </svg>
  );
}

function Diagram({ model, width, tab, name, speed }) {
  const id = name + tab + useId().replaceAll(':', '');
  const svg = useRef(null);
  const previous = useRef(new Map());
  const colors = Object.values(palette);
  function render({ tag, props, arrow, children, text }, i) {
    const attributes = { ...props, key: props['data-key'] ?? i };
    if (arrow) attributes.markerEnd = 'url(#' + id + '-' + colors.indexOf(props.stroke) + ')';
    return createElement(tag, attributes, children?.map(render) ?? text);
  }
  // SVG coordinates stay stable when the page scrolls or the caption changes height.
  useLayoutEffect(() => {
    const next = new Map();
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    for (const node of svg.current.querySelectorAll('g[data-key]')) {
      node.getAnimations().forEach((a) => a.cancel());
      const { key, origin } = node.dataset;
      const rect = node.getBBox();
      const x = rect.x + rect.width / 2,
        y = rect.y + rect.height / 2;
      next.set(key, { x, y, width, tab });
      const from = previous.current.get(key) ?? previous.current.get(origin);
      if (reduce) continue;
      if (!from) {
        if (previous.current.size)
          node.animate(
            [
              { opacity: 0, transform: 'translateY(8px)' },
              { opacity: 1, transform: 'translateY(0)' },
            ],
            { duration: 380 / speed, easing: 'ease-out' },
          );
        continue;
      }
      if (from.tab !== tab || from.width !== width || (from.x === x && from.y === y)) continue;
      node.animate(
        [{ transform: `translate(${from.x - x}px,${from.y - y}px)` }, { transform: 'translate(0,0)' }],
        { duration: 580 / speed, easing: 'cubic-bezier(.22,.78,.24,1)' },
      );
    }
    previous.current = next;
  }, [model, width, tab]);
  return (
    <svg
      ref={svg}
      className="scene-svg"
      viewBox={`0 0 ${width} ${model.height}`}
      role="img"
      aria-label={model.caption}
    >
      <desc>{model.legend}</desc>
      <defs>
        {colors.map((color, i) => (
          <marker
            key={color}
            id={id + '-' + i}
            markerWidth="6"
            markerHeight="6"
            refX="5.5"
            refY="3"
            orient="auto"
          >
            <path d="M0 0L6 3L0 6Z" fill={color} />
          </marker>
        ))}
      </defs>
      {model.shapes.map(render)}
    </svg>
  );
}

export default function LessonDiagram({ name, tab, values: initial }) {
  const { lesson, scene } = scenes[name];
  const [state, update] = useState({
    tab,
    step: 0,
    values: initial ?? lesson.defaults,
  });
  const [width, resize] = useState(600);
  const holder = useRef(null);
  const [visible, setVisible] = useState(false);
  const [playing, setPlaying] = useState(false);
  const { step, values } = state;
  const [speed, setSpeed] = useState(1);
  const model = useMemo(() => scene({ ...state, width }), [scene, state, width]);
  const { groups, steps, legend, note } = model;
  const last = step === steps.length - 1;

  useLayoutEffect(() => {
    const watch = new ResizeObserver(([item]) => {
      if (item.contentRect.width) resize(Math.min(680, Math.max(320, Math.floor(item.contentRect.width))));
    });
    watch.observe(holder.current);
    return () => watch.disconnect();
  }, []);
  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const stop = () => setPlaying(false);
    if (media.matches) update((s) => ({ ...s, step: steps.length - 1 }));
    else setPlaying(true);
    media.addEventListener('change', stop);
    const view = new IntersectionObserver(([entry]) => setVisible(entry.intersectionRatio >= 0.55), {
      threshold: 0.55,
    });
    view.observe(holder.current);
    return () => {
      view.disconnect();
      media.removeEventListener('change', stop);
    };
  }, []);
  useEffect(() => {
    if (!playing || !visible || last) return;
    const timer = setTimeout(
      () => {
        update((s) => ({ ...s, step: s.step + 1 }));
        if (step === steps.length - 2) setPlaying(false);
      },
      Math.min(6200, 1700 + steps[step][1].length * 48) / speed,
    );
    return () => clearTimeout(timer);
  }, [state, playing, visible, last, steps.length, speed]);

  function seek(step) {
    setPlaying(false);
    update({ ...state, step });
  }
  function toggle() {
    if (last) update({ ...state, step: 0 });
    setPlaying(!playing || last);
  }
  return (
    <figure className="illustration" id={tab === 0 ? 'figure' : undefined} aria-label={lesson.tabs[tab]}>
      <div className="scene-image" ref={holder} style={{ minHeight: model.height }}>
        <Diagram model={model} width={width} tab={tab} name={name} speed={speed} />
      </div>
      <figcaption>
        <div className="filmstrip">
          <button onClick={toggle} className="play">
            {last ? '다시 보기' : playing ? '일시 정지' : '재생'}
          </button>
          <button disabled={!step} aria-label="이전 장면" onClick={() => seek(step - 1)}>
            <Arrow back />
          </button>
          <input
            type="range"
            min={0}
            max={steps.length - 1}
            value={step}
            aria-label={lesson.tabs[tab] + ' 장면'}
            aria-valuetext={steps[step][0]}
            onChange={(e) => seek(+e.target.value)}
          />
          <button disabled={last} aria-label="다음 장면" onClick={() => seek(step + 1)}>
            <Arrow />
          </button>
          <PlaybackSpeed speed={speed} onChange={setSpeed} />
          <span>
            {step + 1} / {steps.length}
          </span>
        </div>
        <div className="scene-comment" aria-live={playing ? 'off' : 'polite'}>
          {steps.map(([title, body], i) => (
            <p key={i} style={{ visibility: i === step ? 'visible' : 'hidden' }}>
              <b>{title}</b> <Text value={body} />
            </p>
          ))}
        </div>
        {groups.length > 0 && (
          <div className="scene-options">
            {groups.map(([index, label, options]) => (
              <div key={index} role="group" aria-label={label}>
                <span>{label}</span>
                {options.map((option, j) => (
                  <button
                    key={option}
                    aria-pressed={values[index] === j}
                    onClick={() => {
                      const next = changeOption(lesson, state, index, j);
                      update(next);
                      setPlaying(
                        next.step === 0 && !matchMedia('(prefers-reduced-motion: reduce)').matches,
                      );
                    }}
                  >
                    {option}
                  </button>
                ))}
              </div>
            ))}
          </div>
        )}
        <details
          onToggle={(e) => {
            if (e.currentTarget.open) setPlaying(false);
          }}
        >
          <summary>그림 읽는 법과 가정</summary>
          <p>
            {legend} {note}
          </p>
        </details>
      </figcaption>
    </figure>
  );
}
