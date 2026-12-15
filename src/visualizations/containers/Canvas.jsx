import './containers.css';

export function Canvas({ title, children, controls, result, reason, note, height = 242 }) {
  return (
    <figure className="concept">
      <div className="sheet">
        <svg role="img" aria-label={title} viewBox={`0 0 340 ${height}`}>
          {children}
        </svg>
      </div>
      <figcaption>
        {controls}
        <div className="finding" aria-live="polite">
          <strong>{result}</strong>
          <p>{reason}</p>
        </div>
      </figcaption>
      <p className="assumption">{note}</p>
    </figure>
  );
}
export function Choices({ label, options, value, onChange }) {
  return (
    <div className="choices" role="group" aria-label={label}>
      <span>{label}</span>
      {options.map((v, i) => (
        <button type="button" key={v} aria-pressed={i === value} onClick={() => onChange(i)}>
          {v}
        </button>
      ))}
    </div>
  );
}
export function Caption({ x, y, children, tone = '', size = 12, anchor = 'middle' }) {
  return (
    <text x={x} y={y} textAnchor={anchor} dominantBaseline="central" className={tone} fontSize={size}>
      {children}
    </text>
  );
}
export function Node({ x, y, w = 100, h = 40, name, info, state = '', size = 13 }) {
  return (
    <g className={'unit ' + state}>
      <rect x={x} y={y} width={w} height={h} rx="7" />
      <Caption x={x + w / 2} y={y + h / 2 - (info ? 8 : 0)} size={size}>
        {name}
      </Caption>
      {info && (
        <Caption x={x + w / 2} y={y + h / 2 + 9} tone="detail" size={11.5}>
          {info}
        </Caption>
      )}
    </g>
  );
}
export function Route({ d, run, failed = false }) {
  return (
    <g className={failed ? 'route blocked' : 'route'}>
      <path d={d} pathLength="1" />
      <circle key={run} r="4.5" style={{ offsetPath: 'path("' + d + '")' }} />
    </g>
  );
}
