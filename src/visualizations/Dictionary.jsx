import { useState, useLayoutEffect, useRef } from 'react';
import { RedisDict, fnv1a, encodingOf } from './models/redis-dict';
import { SkipList } from './models/skiplist';
import { Player, useTrace, Switch } from './Player';

const bits = (n, width) => n.toString(2).padStart(width, '0');
export function Mask() {
  const [key, setKey] = useState('A12'),
    [size, resize] = useState(4);
  const hash = fnv1a(key),
    pick = hash & (size - 1);
  return (
    <div className="lab">
      <div className="tools">
        <label>
          키
          <input
            maxLength={24}
            style={{ width: 120 }}
            value={key}
            onChange={(e) => setKey(e.target.value)}
          />
        </label>
        {['A12', 'C07', 'B21'].map((k) => (
          <button key={k} aria-pressed={k === key} onClick={() => setKey(k)}>
            {k}
          </button>
        ))}
        <Switch items={[4, 8, 16]} value={size} onChange={resize} />
      </div>
      <div className="plot stack">
        {[
          [hash, '해시 하위 8비트'],
          [size - 1, '마스크'],
          [pick, '버킷 번호'],
        ].map(([n, label]) => (
          <div className="binary" key={label}>
            <span>{label}</span>
            {bits(n & 255, 8)
              .split('')
              .map((v, i) => (
                <b className={2 ** (7 - i) < size ? 'live' : ''} key={i}>
                  {v}
                </b>
              ))}
          </div>
        ))}
        <div className="slots" style={{ '--cols': Math.min(size, 8) }}>
          {Array.from({ length: size }, (_, i) => (
            <span key={i} className={pick === i ? 'tile live' : 'tile'}>
              {i}
            </span>
          ))}
        </div>
      </div>
      <p className="explain">
        <strong>
          {key || '빈 키'} · 버킷 {pick}
        </strong>
        마지막 {Math.log2(size)}비트만 남았습니다. A12와 C07은 4칸에서 충돌합니다. 8칸에서도 같은지
        비교하세요.
      </p>
    </div>
  );
}

function seed() {
  const m = new RedisDict(4);
  m.bulkSet([
    ['A12', 'blue'],
    ['C07', 'red'],
    ['B21', '7'],
  ]);
  return m;
}
export function Dictionary() {
  const [db] = useState(seed);
  const table = useRef(null);
  const previous = useRef(new Map());
  const [cmd, input] = useState('SET B12 8'),
    [blocked, block] = useState(false);
  const [state, show] = useState(() => ({
    snap: db.snapshot(),
    key: 'A12',
    msg: '3번 버킷에서 C07을 지나야 A12를 찾습니다.',
  }));
  const { snap, key, msg, moved = [] } = state;
  // Animate by key, including moves between the two bucket arrays.
  useLayoutEffect(() => {
    const next = new Map(),
      parent = table.current.getBoundingClientRect();
    for (const item of table.current.querySelectorAll('[data-entry]')) {
      const rect = item.getBoundingClientRect();
      const left = rect.left - parent.left,
        top = rect.top - parent.top;
      const old = previous.current.get(item.dataset.entry);
      next.set(item.dataset.entry, { left, top });
      if (
        old &&
        !matchMedia('(prefers-reduced-motion: reduce)').matches &&
        (old.left !== left || old.top !== top)
      ) {
        item.animate(
          [
            {
              transform: `translate(${old.left - left}px,${old.top - top}px)`,
              background: '#683e44',
            },
            { transform: 'none' },
          ],
          { duration: 700, easing: 'ease-in-out' },
        );
      }
    }
    previous.current = next;
  }, [snap]);
  function execute(line) {
    const [op, k, ...rest] = line.trim().split(/\s+/),
      v = rest.join(' ');
    const method = op.toLowerCase();
    if (!k || !['get', 'del', 'set'].includes(method) || (method === 'set' ? !v : v))
      return show({ ...state, msg: 'SET 키 값, GET 키, DEL 키 중 하나를 입력하세요.' });
    const old = db.findEntry(k);
    const steps = db[method](k, v);
    const loc = db.findEntry(k);
    const moved = steps.flatMap((s) => s.deco.movedKeys || []);
    let msg =
      method === 'set'
        ? old
          ? '같은 키의 값만 교체했습니다.'
          : '새 항목을 체인 앞에 연결했습니다.'
        : old
          ? method === 'get'
            ? `값은 ${loc.entry.val}입니다. 체인에서 ${loc.i + 1}번째에 있습니다.`
            : '항목을 빼고 앞뒤를 연결했습니다.'
          : '두 테이블 모두에 키가 없습니다.';
    if (steps.some((s) => s.kind === 'expand'))
      msg += ' 크기가 다른 버킷 배열을 만들었습니다. GET을 반복해 옮겨 보세요.';
    if (blocked && !db.rehashing && db.snapshot().load >= 1)
      msg += ' 백그라운드 저장 중이라 일반 확장을 미룹니다.';
    show({ snap: db.snapshot(), key: k, msg, moved });
  }
  function batch(n) {
    let key;
    for (let i = 0; i < n; i++) {
      key = 'K' + Math.floor(Math.random() * 99999);
      db.set(key, String(i + 1));
    }
    show({ snap: db.snapshot(), key, msg: n + '개 SET 요청 후의 배치입니다.' });
  }
  function reset(empty) {
    db.reset(4);
    db.canResize = !blocked;
    if (!empty)
      db.bulkSet([
        ['A12', 'blue'],
        ['C07', 'red'],
        ['B21', '7'],
      ]);
    show({ snap: db.snapshot(), msg: empty ? '빈 배열입니다.' : '초기 키 세 개를 복원했습니다.' });
  }
  return (
    <div className="lab">
      <form
        className="tools"
        onSubmit={(e) => {
          e.preventDefault();
          execute(cmd);
        }}
      >
        <input
          aria-label="Redis 명령"
          value={cmd}
          onChange={(e) => input(e.target.value)}
          maxLength={128}
        />
        <button className="primary">실행</button>
        {['SET B12 8', 'GET A12', 'DEL C07'].map((line) => (
          <button
            type="button"
            key={line}
            onClick={() => {
              input(line);
              execute(line);
            }}
          >
            {line}
          </button>
        ))}
      </form>
      <div className="plot split" ref={table}>
        {[snap.ht0, snap.ht1].map((tab, t) => (
          <div className="stack" key={t}>
            <strong>
              {t ? '새 배열' : '기존 배열'}{' '}
              {tab &&
                `· ${tab.used}개 / ${tab.size}칸 · 부하율 ${(tab.used / tab.size).toFixed(2)}`}
            </strong>
            {tab ? (
              tab.buckets.map((row, i) => (
                <div
                  key={i}
                  className={'bucketRow ' + (t === 0 && i === snap.rehashidx ? 'cursor' : '')}
                >
                  <b>{i}</b>
                  <div className="chips chain">
                    {row.length ? (
                      row.map((e) => (
                        <span
                          data-entry={e.key}
                          key={e.key}
                          className={e.key === key || moved.includes(e.key) ? 'live' : ''}
                        >
                          {e.key} <b>{e.val}</b> <small>{e.enc}</small>
                        </span>
                      ))
                    ) : (
                      <small className="muted">
                        {!t && i < snap.rehashidx ? '이동 완료' : '비어 있음'}
                      </small>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <p className="muted">
                이동할 배열이 없습니다. 기존 배열이 가득 차면 다음 SET의 확장 여부를 확인하세요.
              </p>
            )}
          </div>
        ))}
      </div>
      <div className="explain">
        <strong>{snap.ht1 ? '다음 버킷 ' + snap.rehashidx : '배열 1개'}</strong>
        {msg} {moved.length > 0 && '이동한 키 · ' + moved.join(', ')}
      </div>
      <div className="tools">
        <label>
          <input
            type="checkbox"
            checked={blocked}
            onChange={(e) => {
              block(e.target.checked);
              db.canResize = !e.target.checked;
            }}
          />
          BGSAVE 중
        </label>
        <button onClick={() => batch(1)}>SET 1개</button>
        <button onClick={() => batch(5)}>SET 5개</button>
        <button
          disabled={!snap.ht1}
          onClick={() => {
            db.rehashAll();
            show({ snap: db.snapshot(), msg: '남은 항목을 옮기고 기존 배열을 해제했습니다.' });
          }}
        >
          리해싱 완료
        </button>
        <button onClick={() => reset(false)}>예제 복원</button>
        <button onClick={() => reset(true)}>비우기</button>
      </div>
    </div>
  );
}

function makeList() {
  let rolls = [0.8, 0.1, 0.15, 0.9, 0.8, 0.2, 0.8, 0.9];
  const list = new SkipList(() => rolls.shift() ?? Math.random());
  list.bulk([
    [6, '가'],
    [14, '나'],
    [22, '다'],
    [30, '라'],
    [38, '마'],
  ]);
  return list;
}
export function Levels() {
  const [score, setScore] = useState(30),
    [member, setMember] = useState('바');
  const t = useTrace(
    () => ({ list: makeList() }),
    (m) => m.list.search(30),
  );
  const { snap: s, deco: d, kind } = t.frame;
  const list = t.model.list;
  const rows = [{ ...s.head, member: 'HEAD', level: s.level }, ...s.nodes];
  const w = rows.length * 68 + 8,
    h = s.level * 54 + 72;
  const x = (i) => 38 + i * 68,
    y = (i) => 28 + 54 * (s.level - 1 - i);
  function add() {
    const k = member.trim();
    if (!k || k === 'HEAD') return;
    const steps = list.remove(k);
    t.run([...steps, ...list.insert(score, k)]);
  }
  const guides = {
    start: '가장 높은 층에서 출발합니다. 선 위의 수는 한 번에 건너뛰는 원소 수입니다.',
    walk: '목표보다 작은 점수까지 한 번에 이동합니다.',
    down: d.level
      ? '다음 점수가 목표 이상이거나 길이 끝났습니다. 한 층 내려갑니다.'
      : '맨 아래층에서 바로 다음 원소를 확인합니다.',
    miss: '그 점수가 없습니다.',
    dice: '진급 추첨이 끝났습니다. 새 높이는 ' + d.newLevel + '입니다.',
    grow: '기존 최고층보다 높아 시작점에 층을 더합니다.',
    link: '앞뒤 포인터를 연결하고 건너뛰는 거리를 갱신합니다.',
    done: d.found
      ? '찾은 멤버는 ' + d.found + '입니다.'
      : '정렬 순서와 화살표 길이가 바뀌었습니다.',
    idle: '점수와 멤버를 넣어 보세요.',
  };
  return (
    <Player
      trace={t}
      caption="스킵 리스트"
      guide={guides[kind]}
      stats={{
        원소: s.length,
        층: s.level,
        포인터: s.nodes.reduce((a, n) => a + n.level, 0),
        '찾은 순위': d.found ? s.nodes.findIndex((n) => n.member === d.found) + 1 : '미정',
      }}
      tools={
        <>
          <label>
            점수
            <input
              style={{ width: 74 }}
              type="number"
              value={score}
              onChange={(e) => setScore(Math.max(-999, Math.min(999, Math.trunc(+e.target.value))))}
            />
          </label>
          <button className="primary" onClick={() => t.run(list.search(score))}>
            점수 탐색
          </button>
          <label>
            멤버
            <input
              style={{ width: 75 }}
              maxLength={4}
              value={member}
              onChange={(e) => setMember(e.target.value)}
            />
          </label>
          <button disabled={!member.trim() || member === 'HEAD'} onClick={add}>
            ZADD
          </button>
          <button
            disabled={!list.length}
            onClick={() =>
              t.run([
                { snap: list.snapshot(), kind: 'idle', deco: {} },
                ...list.remove(list.order()[Math.floor(Math.random() * list.length)].member),
              ])
            }
          >
            무작위 삭제
          </button>
          <button
            onClick={() => {
              t.model.list = makeList();
              setScore(30);
              setMember('바');
              t.run(t.model.list.search(30), false);
            }}
          >
            예제 복원
          </button>
          <button
            onClick={() => {
              t.model.list = new SkipList();
              t.run([{ snap: t.model.list.snapshot(), kind: 'idle', deco: {} }]);
            }}
          >
            비우기
          </button>
        </>
      }
    >
      <svg
        viewBox={`0 0 ${w} ${h}`}
        width={w * 1.25}
        style={{ minWidth: w * 0.78 }}
        role="img"
        aria-label="층별 포인터와 span"
      >
        {rows.map((n, i) => (
          <g key={n.member}>
            <path
              d={`M${x(i)} ${y(n.level - 1)}V${y(0) + 16}`}
              className="edge"
              strokeDasharray="3 4"
            />
            {Array.from({ length: n.level }, (_, j) => {
              const to = n.forwards[j],
                on = d.cursor === n.member && (d.found || d.level === j);
              return (
                <g key={j} data-focus={!!on}>
                  {to != null && (
                    <>
                      <path
                        className={
                          'edge ' +
                          (d.path?.some((p) => p.from.member === n.member && p.level === j)
                            ? 'tracked'
                            : '')
                        }
                        d={`M${x(i) + 20} ${y(j)}H${x(to + 1) - 21}l-6 -4m6 4-6 4`}
                      />
                      <text className="sub" x={(x(i) + x(to + 1)) / 2} y={y(j) - 11}>
                        {n.spans[j]}
                      </text>
                    </>
                  )}
                  <rect
                    x={x(i) - 20}
                    y={y(j) - 13}
                    width="40"
                    height="26"
                    rx="6"
                    fill={on ? 'var(--tone)' : '#223043'}
                    stroke={on ? 'var(--tone)' : '#57657a'}
                  />
                  <text x={x(i)} y={y(j)} style={on ? { fill: '#15202a' } : {}}>
                    {i ? n.score : 'L' + (j + 1)}
                  </text>
                </g>
              );
            })}
            <text x={x(i)} y={h - 49} className="hot">
              {i ? n.member : '시작'}
            </text>
            <text x={x(i)} y={h - 26} className="sub">
              {i ? i + '위' : ''}
            </text>
          </g>
        ))}
      </svg>
    </Player>
  );
}
export function Encoding() {
  const [val, set] = useState('42');
  return (
    <div className="lab">
      <div className="tools">
        <label>
          문자열 값<input value={val} onChange={(e) => set(e.target.value)} />
        </label>
        {['42', '한'.repeat(14), '한'.repeat(15)].map((v, i) => (
          <button key={v} onClick={() => set(v)}>
            {['정수', '한글 14자', '한글 15자'][i]}
          </button>
        ))}
      </div>
      <div className="plot chips">
        <b>{new TextEncoder().encode(val).length} B</b>
        {['int', 'embstr', 'raw'].map((k) => (
          <span key={k} className={encodingOf(val).enc === k ? 'live' : ''}>
            {k}
          </span>
        ))}
      </div>
    </div>
  );
}
