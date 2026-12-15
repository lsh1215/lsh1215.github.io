import { useState } from 'react';
import { BTree } from './models/btree';
import { Meter, Player, useTrace } from './Player';

import { seeds } from './examples';
function Tree({ tree, deco = {}, target, choose }) {
  const positions = new Map();
  const nodes = new Map(tree.nodes.map((n) => [n.id, n]));
  let width = 0;
  // Allocate a full horizontal slot for each leaf, then centre each parent.
  const cell = 40;
  function place(id) {
    const n = nodes.get(id);
    const w = Math.max(1, n.keys.length) * cell;
    const children = n.childIds.map(place);
    const x = children.length ? (children[0].x + children.at(-1).x) / 2 : width + 18 + w / 2;
    if (!children.length) width += w + 36;
    const box = { ...n, w, x, y: 30 + n.depth * 108, children };
    positions.set(id, box);
    return box;
  }
  place(tree.rootId);
  const height = tree.height * 108;
  return (
    <svg
      role="img"
      aria-label={tree.height + '층 트리, 키 ' + tree.keyCount + '개'}
      width={Math.max(300, width * 1.22)}
      style={{
        minWidth: Math.max(110, width * 0.87),
        height: 'auto',
        maxHeight: Math.max(150, height * 1.22),
      }}
      viewBox={`0 0 ${width} ${height}`}
    >
      {[...positions.values()].map((n) => (
        <g key={n.id}>
          {n.children.map((child, i) => {
            const x = n.x - n.w / 2 + i * cell;
            return (
              <path
                key={child.id}
                className={
                  'edge ' +
                  (deco.edge?.some(([id, j]) => id === n.id && j === i) ||
                  (deco.path?.includes(n.id) && deco.active?.includes(child.id))
                    ? 'tracked'
                    : '')
                }
                d={`M${x} ${n.y + 38} C${x} ${n.y + 66},${child.x} ${child.y - 50},${child.x} ${child.y}`}
              />
            );
          })}
          {n.nextId && positions.has(n.nextId) && (
            <path
              className={'edge ' + (deco.leafLink?.[0] === n.id ? 'tracked' : '')}
              strokeDasharray="4 3"
              d={`M${n.x + n.w / 2} ${n.y + 19}h35l-6-4m6 4-6 4`}
            />
          )}
        </g>
      ))}
      {[...positions.values()].map((n) => {
        const on = deco.active?.includes(n.id) || deco.scanned?.includes(n.id);
        return (
          <g
            key={n.id}
            data-focus={deco.active?.[0] === n.id}
            style={{
              transform: `translate(${n.x - n.w / 2}px,${n.y}px)`,
              transition: 'transform .45s',
            }}
          >
            <rect
              width={n.w}
              height="38"
              rx="7"
              fill={on ? 'var(--tint)' : '#202936'}
              stroke={on ? 'var(--tone)' : '#536377'}
              strokeWidth="1.6"
            />
            {n.depth > 0 && !n.leaf && (
              <rect x={n.w / 2 - 22} y="-23" width="44" height="19" rx="6" fill="#11161d" />
            )}
            <text x={n.w / 2} y={n.leaf && n.depth ? 54 : -13} className={on ? 'hot' : 'sub'}>
              {n.depth === 0 ? '루트' : n.leaf ? '리프' : '내부'} {n.id}
            </text>
            {!n.keys.length && (
              <text x={20} y={19} className="sub">
                빈 칸
              </text>
            )}
            {n.keys.map((k, i) => {
              const match =
                k === target || deco.keyHi?.[n.id]?.includes(i) || deco.medianKey?.[n.id] === i;
              return (
                <g
                  key={k}
                  transform={`translate(${i * cell} 0)`}
                  onClick={() => choose?.(k)}
                  style={{ cursor: choose ? 'pointer' : 'default' }}
                >
                  {i > 0 && <path d="M0 0v38" stroke="#506073" />}
                  {match && <rect x="2" y="2" width="36" height="34" rx="6" fill="var(--tone)" />}
                  <text x="20" y="19" style={match ? { fill: '#0f1919' } : {}}>
                    {k}
                  </text>
                  {!n.leaf && <circle cx="0" cy="38" r="3" fill="var(--tone)" />}
                </g>
              );
            })}
            {!n.leaf && <circle cx={n.w} cy="38" r="3" fill="var(--tone)" />}
          </g>
        );
      })}
    </svg>
  );
}

export function Routing() {
  const [key, set] = useState(26);
  const t = new BTree({ order: 4, mode: 'btree' });
  t.bulkLoad([8, 16, 23, 29, 34, 42, 51]);
  const tree = t.snapshot(),
    root = tree.nodes[0];
  const path = t.search(key);
  const route = path.steps.find((s) => s.kind === 'route');
  const child = route?.deco.edge[0][1];
  const id = root.childIds[child];
  const dest = tree.nodes.find((n) => n.id === id);
  return (
    <div className="lab">
      <div className="tools">
        <label>
          찾을 키{' '}
          <input type="range" min="1" max="60" value={key} onChange={(e) => set(+e.target.value)} />
          <b>{key}</b>
        </label>
        {[8, 16, 26, 42, 51].map((k) => (
          <button key={k} aria-pressed={key === k} onClick={() => set(k)}>
            {k}
          </button>
        ))}
      </div>
      <div className="board">
        <Tree
          tree={tree}
          target={key}
          choose={set}
          deco={{ active: [id ?? root.id], edge: route?.deco.edge }}
        />
      </div>
      <div className="explain">
        <strong>{path.found ? '찾았습니다' : '없는 키입니다'}</strong>
        {dest
          ? `${root.keys[child - 1] ?? '−∞'} < ${key} < ${root.keys[child] ?? '∞'} 구간입니다. ${child + 1}번째 포인터가 가리키는 리프에서 ${dest.keys.join(', ')}와 비교합니다.`
          : `루트에 ${key}이 저장돼 있어 여기서 탐색을 마칩니다.`}
      </div>
    </div>
  );
}

const hints = {
  start: '변경 전의 키와 페이지 경계를 먼저 확인하세요.',
  visit: '강조한 페이지 한 장을 읽습니다.',
  route: '경계 키를 비교해 내려갈 포인터를 하나 고릅니다.',
  place: '리프 안에서 정렬 순서를 유지합니다.',
  overflow: '한 페이지의 키가 차수보다 하나 적어야 합니다. 지금은 한 칸이 부족합니다.',
  split: '한 페이지를 두 장으로 나눠 부모가 두 구간을 구별하도록 합니다.',
  promote: '부모에 경계 키를 넣었습니다. 부모도 넘치면 같은 과정을 반복합니다.',
  newroot: '루트가 나뉘어 높이가 한 층 늘었습니다.',
  underflow: '최소 점유량을 채우지 못했습니다. 이웃의 여유를 확인합니다.',
  borrow: '이웃에서 하나를 빌리고 부모의 경계도 조정합니다.',
  merge: '빌려줄 수 없어 두 페이지를 합칩니다.',
  shrink: '비어 있는 루트를 없애 높이를 한 층 줄입니다.',
  miss: '해당 키가 없습니다.',
  err: '이 모형은 중복 키를 허용하지 않습니다.',
  found: '표시된 칸에서 키를 찾았습니다.',
  scan: '조건을 만족하는 칸만 선택합니다.',
  link: '부모에 다시 올라가지 않고 오른쪽 리프를 읽습니다.',
};
export function TreeLab({ plus = false }) {
  const [key, set] = useState(27),
    [end, setEnd] = useState(35);
  const trace = useTrace(
    () => {
      const tree = new BTree({ order: 4, mode: plus ? 'bplus' : 'btree' });
      tree.bulkLoad(seeds);
      return tree;
    },
    (m) => [
      {
        tree: m.snapshot(),
        label: '초기 상태',
        guide: '27을 삽입하면 어느 페이지가 먼저 가득 찰까요?',
      },
    ],
  );
  const { model: m, frame: f, run } = trace;
  function reset(keys, order = m.order) {
    m.reset(order, m.mode);
    m.bulkLoad(keys);
    run([
      {
        tree: m.snapshot(),
        label: '시작',
        guide: '키를 선택하거나 숫자를 입력해 구조를 바꿔 보세요.',
      },
    ]);
  }
  function op(kind, k = key) {
    const name = { insert: '삽입', search: '탐색', remove: '삭제', rangeScan: '범위' }[kind];
    const range = kind === 'rangeScan',
      lo = Math.min(k, end),
      hi = Math.max(k, end);
    const res = range ? m.rangeScan(lo, hi) : m[kind](k);
    return res.steps.map((s) => {
      let guide = hints[s.kind];
      if (s.kind === 'route' && s.deco.edge) {
        const [parent, child] = s.deco.edge[0];
        const node = s.tree.nodes.find((n) => n.id === parent);
        guide = `${range ? lo : k}의 위치는 ${child + 1}번째 구간입니다. 포인터를 따라 페이지 ${node.childIds[child]}로 내려갑니다.`;
      }
      if (s.kind === 'found' || (s.kind === 'done' && kind === 'search' && res.found))
        guide = `${k}을 찾았습니다. 경로에서 읽은 페이지는 ${s.last.reads}장입니다.`;
      if (s.kind === 'median') {
        const n = s.tree.nodes.find((n) => n.id === s.deco.active[0]);
        guide =
          `경계는 ${n.keys[s.deco.medianKey[n.id]]}입니다. ` +
          (plus && n.leaf
            ? '오른쪽 리프에 남기고 부모에 복사합니다.'
            : '이 키를 양쪽에서 빼고 부모로 옮깁니다.');
      }
      if (s.kind === 'done' && kind !== 'search')
        guide = range
          ? `범위에 속하는 키 ${res.found.join(', ') || '없음'} · ${res.found.length}건`
          : `변경 후 높이는 ${s.tree.height}, 페이지 수는 ${s.tree.nodes.length}입니다.`;
      return { ...s, label: name + ' ' + (range ? lo + ' ~ ' + hi : k), guide };
    });
  }
  const random = () => Math.floor(1 + Math.random() * 98);
  return (
    <Player
      trace={trace}
      caption={f.label}
      guide={f.guide}
      stats={{
        높이: f.tree.height,
        페이지: f.tree.nodes.length,
        읽기: f.last?.reads ?? 0,
        비교: f.last?.cmp ?? 0,
        분할: f.last?.splits ?? 0,
        병합: f.last?.merges ?? 0,
      }}
      tools={
        <>
          <label>
            차수
            <select value={m.order} onChange={(e) => reset(m.keysInOrder(), +e.target.value)}>
              {[3, 4, 5, 6, 7, 8].map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </label>
          <label>
            키
            <input
              type="number"
              min="0"
              max="999"
              style={{ width: 72 }}
              value={key}
              onChange={(e) => set(Math.max(0, Math.min(999, Math.trunc(+e.target.value))))}
            />
          </label>
          {['insert', 'search', 'remove'].map((kind, i) => (
            <button className={!i ? 'primary' : ''} key={kind} onClick={() => run(op(kind))}>
              {['삽입', '탐색', '삭제'][i]}
            </button>
          ))}
          {plus && (
            <>
              <label>
                끝 키
                <input
                  type="number"
                  value={end}
                  style={{ width: 72 }}
                  onChange={(e) => setEnd(+e.target.value)}
                />
              </label>
              <button onClick={() => run(op('rangeScan'))}>범위 읽기</button>
            </>
          )}
          <button onClick={() => run(op('insert', random()))}>무작위 1개</button>
          <button
            onClick={() => run(Array.from({ length: 5 }, () => op('insert', random())).flat())}
          >
            무작위 5개
          </button>
          <button
            onClick={() => {
              set(27);
              reset(seeds, 4);
            }}
          >
            예제 복원
          </button>
          <button onClick={() => reset([])}>비우기</button>
        </>
      }
    >
      <Tree tree={f.tree} deco={f.deco} choose={set} />
    </Player>
  );
}

export function Contrast() {
  const [step, set] = useState(0);
  return (
    <div className="lab">
      <div className="tools">
        {['삽입 전', '27 삽입', '분할 후', '31 찾기'].map((label, i) => (
          <button key={label} aria-pressed={step === i} onClick={() => set(i)}>
            {label}
          </button>
        ))}
      </div>
      <div className="split plot">
        {['btree', 'bplus'].map((mode) => {
          const tree = new BTree({ order: 4, mode });
          tree.bulkLoad(seeds);
          const frames = tree.insert(27).steps;
          const frame =
            step === 0
              ? frames[0]
              : step === 1
                ? frames.find((f) => f.kind === 'median')
                : frames.at(-1);
          const seek = tree.search(31);
          return (
            <div key={mode} className="stack">
              <strong>{mode === 'btree' ? 'B-Tree' : 'B+Tree'}</strong>
              <div className="board">
                <Tree
                  tree={frame.tree}
                  deco={step === 3 ? seek.steps.find((f) => f.kind === 'found')?.deco : frame.deco}
                  target={step === 2 ? 31 : undefined}
                />
              </div>
              <p>
                {step === 0
                  ? '오른쪽 리프에 키 세 개가 있습니다.'
                  : step === 1
                    ? mode === 'btree'
                      ? '27을 부모로 옮깁니다.'
                      : '31을 부모에 복사합니다.'
                    : mode === 'btree'
                      ? '31은 오른쪽 리프에만 있습니다.'
                      : '31은 경계와 리프 양쪽에 있습니다.'}
              </p>
            </div>
          );
        })}
      </div>
      <div className="explain">
        두 트리의 차수와 삽입 순서는 같습니다. 강조된 숫자가 두 번 보여도 B+Tree의 데이터는 한
        건입니다.
      </div>
    </div>
  );
}
const presets = {
  '16 KiB': [16384, 128, 70, 8, 6, 7, 128, 100000000],
  '8 KiB': [8192, 40, 90, 8, 6, 8, 64, 100000000],
  UUID: [16384, 128, 70, 16, 6, 7, 128, 100000000],
};
export function Fanout() {
  const [inputs, update] = useState(presets['16 KiB']);
  const [page, oh, fill, key, ptr, extra, row, n] = inputs;
  const bytes = ((page - oh) * fill) / 100,
    f = Math.floor(bytes / (key + ptr + extra)),
    b = Math.floor(bytes / row);
  const ok = f >= 2 && b >= 1 && fill <= 100 && n >= 1;
  const levels = ok ? [Math.ceil(n / b)] : [];
  while (levels.at(-1) > 1) levels.push(Math.ceil(levels.at(-1) / f));
  const fmt = (x) => x.toLocaleString('ko');
  return (
    <div className="lab">
      <div className="tools">
        {Object.entries(presets).map(([k, v]) => (
          <button key={k} onClick={() => update(v)}>
            {k}
          </button>
        ))}
      </div>
      <div className="tools">
        {['페이지 B', '헤더 B', '채움률 %', '키 B', '포인터 B', '추가 B', '레코드 B', '행 수'].map(
          (k, i) => (
            <label key={k}>
              {k}
              <input
                type="number"
                min="0"
                style={{ width: i === 7 ? 130 : 88 }}
                value={inputs[i]}
                onChange={(e) =>
                  update(
                    inputs.with(
                      i,
                      Math.max(
                        [1, 4, 5].includes(i) ? 0 : 1,
                        Math.min(1e12, Math.floor(+e.target.value)),
                      ),
                    ),
                  )
                }
              />
            </label>
          ),
        )}
      </div>
      {ok ? (
        <>
          <div className="plot stack">
            {levels
              .slice()
              .reverse()
              .map((v, i) => (
                <Meter
                  key={i}
                  value={Math.log10(v + 1)}
                  max={Math.log10(levels[0] + 1)}
                  label={i === levels.length - 1 ? '리프' : i ? '내부 ' + i : '루트'}
                  text={fmt(v) + '장'}
                />
              ))}
          </div>
          <div className="explain">
            <strong>
              팬아웃 {fmt(f)} · 높이 {levels.length}
            </strong>{' '}
            리프 한 장에 {b}행씩 담습니다. 캐시가 비면 경로당 {levels.length}장, 내부 페이지가 모두
            캐시에 있으면 리프 1장을 읽습니다. 같은 행 수의 균형 이진 트리는 최소{' '}
            {Math.ceil(Math.log2(n + 1))}층입니다.
          </div>
        </>
      ) : (
        <p className="explain">
          채움률을 100% 이하로 두고 페이지가 포인터 2개와 해당 키 또는 레코드 한 개를 담을 수 있게
          조정하세요.
        </p>
      )}
    </div>
  );
}
