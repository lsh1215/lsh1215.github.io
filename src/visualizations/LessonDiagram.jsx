import { createElement, useId, useLayoutEffect, useRef, useState } from 'react';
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

function Diagram({ model, width, tab }) {
  const id = useId().replaceAll(':', '');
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
      if (!from || reduce || from.tab !== tab || from.width !== width || (from.x === x && from.y === y))
        continue;
      node.animate(
        [{ transform: `translate(${from.x - x}px,${from.y - y}px)` }, { transform: 'translate(0,0)' }],
        { duration: 460, easing: 'cubic-bezier(.22,.68,.22,1)' },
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

export default function LessonDiagram({ name }) {
  const { lesson, scene } = scenes[name];
  const [state, update] = useState({ tab: 0, step: 0, values: lesson.defaults });
  const [width, resize] = useState(600);
  const holder = useRef(null);
  useLayoutEffect(() => {
    const watch = new ResizeObserver(([item]) => {
      if (item.contentRect.width) resize(Math.min(680, Math.max(320, Math.floor(item.contentRect.width))));
    });
    watch.observe(holder.current);
    return () => watch.disconnect();
  }, []);
  const { step, values, tab } = state;
  const model = scene({ ...state, width });
  const { groups, steps, caption, legend, note } = model;
  const [title, body, question] = steps[step];
  const last = step === steps.length - 1;
  const seek = (step) => update({ ...state, step });
  return (
    <div className="lesson-content">
      <h1>{lesson.title}</h1>
      <p className="scene-intro">{lesson.intro}</p>
      <div className="scene-topics" role="group" aria-label="학습 개념">
        {lesson.tabs.map((label, i) => (
          <button key={label} aria-pressed={tab === i} onClick={() => update({ ...state, tab: i, step: 0 })}>
            <span>0{i + 1}</span>
            {label}
          </button>
        ))}
      </div>
      <div className="scene-panel">
        <div className="scene-canvas">
          {groups.length > 0 && (
            <div className="scene-options">
              {groups.map(([index, label, options]) => (
                <div className="scene-group" key={index} role="group" aria-label={label}>
                  <span>{label}</span>
                  {options.map((item, j) => (
                    <button
                      key={item}
                      aria-pressed={values[index] === j}
                      onClick={() => update(changeOption(lesson, state, index, j))}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              ))}
            </div>
          )}
          <figure>
            <div className="scene-caption">{caption}</div>
            <div className="scene-image" ref={holder}>
              <Diagram model={model} width={width} tab={tab} />
            </div>
            <figcaption>{legend}</figcaption>
          </figure>
        </div>
        <div className="scene-guide">
          <div className="scene-steps" role="group" aria-label="단계 이동">
            <span>
              {step + 1} / {steps.length}
            </span>
            {steps.map(([label], i) => (
              <button
                key={i}
                className={i < step ? 'done' : ''}
                aria-current={step === i ? 'step' : undefined}
                aria-label={i + 1 + '단계 ' + label}
                onClick={() => seek(i)}
              />
            ))}
          </div>
          <div className="scene-text" aria-live="polite" aria-atomic="true">
            <h2>{title}</h2>
            <p>
              <Text value={body} />
            </p>
          </div>
          <div className="scene-prompt">
            <strong>{last ? '다시 생각하기' : '다음 상태 예측'}</strong>
            <p>{question}</p>
          </div>
          <div className="scene-actions">
            <button className="scene-reset" onClick={() => update({ tab, step: 0, values: lesson.defaults })}>
              초기화
            </button>
            <button className="scene-prev" disabled={!step} onClick={() => seek(step - 1)}>
              <Arrow back />
              이전
            </button>
            <button className="scene-next" onClick={() => seek(last ? 0 : step + 1)}>
              {last ? '처음부터' : '다음 단계'}
              <Arrow back={last} />
            </button>
          </div>
        </div>
      </div>
      <aside className="scene-note">
        <strong>그림의 가정</strong> <Text value={note} />
      </aside>
      <div className="scene-sources">
        {lesson.refs.map(([label, href]) => (
          <a key={href} href={href} target="_blank" rel="noopener noreferrer">
            {label}
            <Arrow />
          </a>
        ))}
      </div>
    </div>
  );
}
