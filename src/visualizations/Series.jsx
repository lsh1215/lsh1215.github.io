import { useState, useEffect } from 'react';
import { PrometheusTSDB } from './models/prometheus-tsdb';
import { Switch } from './Player';

import { points } from './examples';
const dimensions = ['job', 'instance', 'request_id'];
export function Identity() {
  const [narrow, compact] = useState(false);
  useEffect(() => {
    const m = matchMedia('(max-width:600px)');
    const sync = () => compact(m.matches);
    sync();
    m.addEventListener('change', sync);
    return () => m.removeEventListener('change', sync);
  }, []);
  const [selected, set] = useState(['job']);
  const db = new PrometheusTSDB({ chunkSize: 10 });
  db.bulk(
    points.map((p) => ({
      ...p,
      metric: 'latency_ms',
      labels: Object.fromEntries(selected.map((k) => [k, p.labels[k]])),
    })),
  );
  const { series } = db.snapshot();
  const width = narrow ? 336 : 560,
    height = series.length * 68 + 36;
  const x = (t) => (narrow ? 40 + t * 2.6 : 54 + t * 4.45);
  return (
    <div className="lab">
      <div className="tools">
        <span>식별에 쓸 라벨</span>
        {dimensions.map((k) => (
          <button
            key={k}
            aria-pressed={selected.includes(k)}
            onClick={() =>
              set(selected.includes(k) ? selected.filter((t) => t !== k) : [...selected, k])
            }
          >
            {k}
          </button>
        ))}
      </div>
      <div className="stats">
        <span>
          샘플<b>8</b>
        </span>
        <span>
          시계열<b>{series.length}</b>
        </span>
        <span>
          메트릭<b>latency_ms</b>
        </span>
      </div>
      <div className="plot">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          width="760"
          role="img"
          aria-label="라벨에 따라 달라지는 여덟 샘플의 시계열"
          style={{ minWidth: 252 }}
        >
          {points.map((p) => (
            <g key={p.t}>
              <text x={x(p.t)} y={12} style={{ fontSize: narrow ? 11 : 13 }}>
                {p.t}s
              </text>
              <path d={`M${x(p.t)} 24V${height}`} stroke="#344155" strokeDasharray="3 5" />
            </g>
          ))}
          {series.map((s, i) => (
            <g key={s.id}>
              <text x={12} y={i * 68 + 62} className="hot">
                S{s.id}
              </text>
              <path d={`M26 ${i * 68 + 62}H${width - 8}`} className="edge" />
            </g>
          ))}
          {points.map((p) => {
            const s = series.find((g) => g.active.samples.some((a) => a.t === p.t));
            return (
              <g
                key={p.t}
                style={{
                  transform: `translate(${x(p.t)}px,${(s.id - 1) * 68 + 62}px)`,
                  transition: 'transform .55s cubic-bezier(.2,.8,.2,1)',
                }}
              >
                <circle r={16} fill="#223e60" stroke="var(--tone)" />
                <text>{p.v}</text>
              </g>
            );
          })}
        </svg>
        <div className="chips">
          {series.map((s) => (
            <span key={s.id}>
              <b>S{s.id}</b>{' '}
              {Object.entries(s.labels)
                .map(([k, v]) => k + '=' + v)
                .join(' · ') || '라벨 없음'}
            </span>
          ))}
        </div>
      </div>
      <p className="explain">
        <strong>{series.length}개의 시간축</strong>
        {selected.includes('request_id')
          ? '요청마다 새 ID가 생겨 같은 줄에 두 점을 넣을 수 없습니다.'
          : '라벨 조합이 같은 점만 한 줄에 남습니다. 숫자는 지연 시간(ms)입니다.'}
      </p>
    </div>
  );
}

export function Xor() {
  const [value, change] = useState(42),
    [gap, set] = useState(15);
  function bits(n) {
    const a = new DataView(new ArrayBuffer(8));
    a.setFloat64(0, n);
    return a.getBigUint64(0);
  }
  const xor = (bits(42) ^ bits(value)).toString(2).padStart(64, '0');
  const lo = xor.indexOf('1'),
    hi = xor.lastIndexOf('1');
  return (
    <div className="lab">
      <div className="tools">
        <label>
          세 번째 값
          <input
            type="range"
            min="40"
            max="48"
            value={value}
            onChange={(e) => change(+e.target.value)}
          />
          {value}
        </label>
        <label>
          마지막 간격
          <input
            type="range"
            min="10"
            max="20"
            value={gap}
            onChange={(e) => set(+e.target.value)}
          />
          {gap}초
        </label>
      </div>
      <div className="plot stack">
        <div className="chips">
          {[0, 15, 15 + gap].map((n, i) => (
            <span key={n}>
              {n}초 · {i === 2 ? value : 42}
            </span>
          ))}
        </div>
        <strong>두 번째와 세 번째 값의 XOR · 64비트</strong>
        <div className="bitset">
          {[...xor].map((v, i) => (
            <i key={i} className={v === '1' ? 'changed' : ''}>
              {v}
            </i>
          ))}
        </div>
      </div>
      <p className="explain">
        <strong>간격의 차이 {gap - 15}초</strong>
        {lo < 0
          ? '값이 같아 XOR가 모두 0입니다. 값이 반복됐다는 표지만 남길 수 있습니다.'
          : `첫 1부터 마지막 1까지 ${hi - lo + 1}비트입니다. 양끝의 0은 생략할 수 있습니다.`}
      </p>
    </div>
  );
}

function append(m, n, metric) {
  for (let i = 0; i < n; i++) {
    const seq = m.clock / 15;
    m.ingest({
      metric: metric ?? (seq % 3 ? 'http_requests_total' : 'cpu_seconds_total'),
      labels: { job: seq % 2 ? 'web' : 'api', instance: seq % 4 < 2 ? 'a' : 'b' },
      v: seq + 1,
    });
  }
}
export function Blocks() {
  const [db] = useState(() => {
    const m = new PrometheusTSDB({ chunkSize: 3 });
    append(m, 7);
    return m;
  });
  const [state, show] = useState(() => db.snapshot());
  const [filter, choose] = useState('api'),
    [instance, select] = useState('전체'),
    [time, cut] = useState(0);
  const selector = {};
  if (filter !== '전체') selector.job = filter;
  if (instance !== '전체') selector.instance = instance;
  const query = db.query(selector, time, db.clock).at(-1).deco;
  function edit(fn) {
    fn();
    show(db.snapshot());
  }
  function reset(demo) {
    db.reset();
    cut(0);
    if (demo) {
      append(db, 7);
      db.cutBlock();
      append(db, 7);
      db.cutBlock();
      append(db, 2);
    }
  }
  const chunks = state.series.flatMap((s) =>
    [...s.chunks, s.active].filter(Boolean).map((c) => ({ ...c, series: s.id, chunk: c.id })),
  );
  const groups = [...state.blocks, { id: 'Head', chunks }];
  return (
    <div className="lab">
      <div className="tools">
        {['cpu_seconds_total', 'http_requests_total'].map((m, i) => (
          <button key={m} onClick={() => edit(() => append(db, 1, m))}>
            {i ? 'HTTP' : 'CPU'} 샘플
          </button>
        ))}
        <button onClick={() => edit(() => append(db, 7))}>샘플 7개</button>
        <button
          className="primary"
          disabled={!chunks.length}
          onClick={() => edit(() => db.cutBlock())}
        >
          블록 쓰기
        </button>
        <button disabled={state.blocks.length < 2} onClick={() => edit(() => db.compactBlocks())}>
          Compaction
        </button>
        <button onClick={() => edit(() => reset(true))}>블록 2개 예제</button>
        <button onClick={() => edit(() => reset(false))}>비우기</button>
      </div>
      <div className="tools">
        <div className="option-set">
          job <Switch items={['전체', 'api', 'web']} value={filter} onChange={choose} />
        </div>
        <div className="option-set">
          instance <Switch items={['전체', 'a', 'b']} value={instance} onChange={select} />
        </div>
        <label>
          조회 시작
          <input
            type="range"
            min="0"
            max={db.clock}
            step="15"
            value={time}
            onChange={(e) => cut(+e.target.value)}
          />
          {time}초
        </label>
      </div>
      <div className="plot stack">
        <strong>라벨 인덱스 · postings</strong>
        <div className="chips">
          {state.postings.map((p) => (
            <span
              key={p.key}
              className={
                p.key === 'job=' + filter || p.key === 'instance=' + instance ? 'live' : ''
              }
            >
              {p.key}　{p.ids.map((id) => 'S' + id).join(' ')}
            </span>
          ))}
        </div>
        <strong>
          조회 시간 · {time}초부터 {db.clock}초까지
        </strong>
        <div className="timeChart" style={{ '--cut': (time / Math.max(1, db.clock)) * 100 + '%' }}>
          {state.series.map((s) => (
            <div
              key={s.id}
              className={'timeRow ' + (query.hitSeries.includes(s.id) ? 'eligible' : '')}
            >
              <b>S{s.id}</b>
              <div>
                {groups
                  .flatMap((g) => g.chunks)
                  .filter((c) => c.series === s.id)
                  .map((c) => (
                    <span
                      key={c.chunk}
                      className={query.hitChunks.includes(c.chunk) ? 'hit' : ''}
                      style={{
                        left: (100 * c.mint) / db.clock + '%',
                        width: (100 * (c.maxt - c.mint)) / db.clock + '%',
                      }}
                    >
                      {c.samples.map((a) => (
                        <i
                          key={a.t}
                          title={a.t + '초 · ' + a.v}
                          style={{ left: (100 * (a.t - c.mint)) / (c.maxt - c.mint || 1) + '%' }}
                        />
                      ))}
                    </span>
                  ))}
              </div>
            </div>
          ))}
        </div>
        <strong>저장 위치 · 강조한 청크만 읽습니다</strong>
        {groups.map((g) => (
          <div className="token-row" key={g.id}>
            <b>{g.id}</b>
            <div className="chips">
              {g.chunks.length
                ? g.chunks.map((c) => (
                    <span key={c.chunk} className={query.hitChunks.includes(c.chunk) ? 'live' : ''}>
                      S{c.series} · {c.chunk} · {c.mint}~{c.maxt}초 · {c.count}점
                    </span>
                  ))
                : '비어 있음'}
            </div>
          </div>
        ))}
        <strong>WAL · 최근 기록 최대 12개</strong>
        <div className="chips">
          {state.wal.map((r, i) => (
            <span key={i}>
              {r.type} {r.series ? 'S' + r.series : ''}
              {r.type === 'sample' ? ' · ' + r.t + '초' : ''}
            </span>
          ))}
        </div>
      </div>
      <p className="explain">
        <strong>
          시계열 {query.hitSeries.length}개 · 청크 {query.hitChunks.length}개
        </strong>
        라벨이 맞아도 {time}초 전에 끝난 청크는 읽지 않습니다. 블록을 병합한 뒤 같은 조건으로 확인해
        보세요.
      </p>
    </div>
  );
}
