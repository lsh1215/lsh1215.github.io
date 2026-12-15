import { useState } from 'react';
import { ClickHouseMergeTree } from './models/clickhouse-merge-tree';
import { Meter, Switch } from './Player';

import { batch } from './examples';
function Part({ part, query, select }) {
  return (
    <div className="stack">
      <strong>
        {part.id} · 병합 레벨 {part.level} · {part.rows.length}행 · 인덱스 키 {part.marks.length}개
      </strong>
      <div className="granule-strip">
        {part.granules.map((g) => (
          <div
            key={g.no}
            className={query.readGranules.includes(part.id + ':' + g.no) ? 'selected-group' : ''}
          >
            <small>G{g.no}</small>
            <div>
              {g.rows.map((r) => (
                <i className={query.matchedRows.includes(r.id) ? 'selected-row' : ''} key={r.id} />
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="bundles">
        {part.granules.map((g) => {
          const read = query.readGranules.includes(part.id + ':' + g.no);
          return (
            <div className={'tile bundle ' + (read ? 'live' : '')} key={g.no}>
              <small>
                {read ? '읽음' : '건너뜀'} · G{g.no}
              </small>
              <button title="첫 행의 서비스와 날짜로 필터" onClick={() => select(g.mark)}>
                {g.mark.join(' · ')}
              </button>
              {g.rows.map((row) => (
                <div className={query.matchedRows.includes(row.id) ? 'matched' : ''} key={row.id}>
                  <span>{row.service}</span>
                  <span>{row.day}</span>
                  <span>{row.ts}</span>
                  <span>{row.status}</span>
                </div>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}
export function Pruning() {
  const [size, resize] = useState(3),
    [name, filter] = useState('api'),
    [date, day] = useState('12-10'),
    [status, set] = useState('전체');
  const [history, update] = useState(['write']);
  const m = new ClickHouseMergeTree({ granuleSize: size });
  let id = 0;
  for (const event of history) event === 'write' ? m.bulkInsert([batch(id++)]) : m.mergeParts();
  const pred = {};
  if (name !== '전체') pred.service = name;
  if (date !== '전체') pred.fromDay = pred.toDay = date;
  if (status !== '전체') pred.status = +status;
  const q = m.query(pred).at(-1).snap.lastQuery;
  const all = m.query({ ...pred, service: undefined }).at(-1).snap.lastQuery;
  return (
    <div className="lab">
      <div className="tools">
        <div className="option-set">
          서비스 <Switch items={['전체', 'api', 'cdn', 'web']} value={name} onChange={filter} />
        </div>
        <div className="option-set">
          날짜 <Switch items={['전체', '12-10', '12-11']} value={date} onChange={day} />
        </div>
      </div>
      <div className="tools">
        <div className="option-set">
          상태 코드 <Switch items={['전체', '200', '404']} value={status} onChange={set} />
        </div>
        <div className="option-set">
          묶음 크기 <Switch items={[2, 3, 4, 6]} value={size} onChange={resize} />
        </div>
      </div>
      <div className="plot stack scan-body">
        <Meter
          value={all.rowsRead}
          label="서비스 생략"
          max={q.totalRows}
          text={all.rowsRead + '행 읽기'}
        />
        <Meter
          value={q.rowsRead}
          label="현재 조건"
          max={q.totalRows}
          text={q.rowsRead + '행 읽기'}
        />
        {m.parts.map((part) => (
          <Part
            key={part.id}
            part={part}
            query={q}
            select={([s, d]) => {
              filter(s);
              day(d);
            }}
          />
        ))}
      </div>
      <div className="explain">
        <strong>
          전체 {q.totalRows}행 · 읽은 행 {q.rowsRead} · 일치 {q.matchedRows.length}행
        </strong>
        {q.rowsRead - q.matchedRows.length}행은 후보 묶음에 들어 있어서 함께 읽었습니다. 버튼에 적힌
        첫 키를 눌러 조건을 바꾸세요.
      </div>
      <div className="tools">
        <button onClick={() => update([...history, 'write'])}>배치 1개 삽입</button>
        <button onClick={() => update([...history, 'write', 'write'])}>배치 2개 삽입</button>
        <button
          className="primary"
          disabled={m.parts.length < 2}
          onClick={() => update([...history, 'merge'])}
        >
          앞의 두 part 병합
        </button>
        <button
          onClick={() => {
            update(['write']);
            resize(3);
            filter('api');
            day('12-10');
            set('전체');
          }}
        >
          예제 복원
        </button>
        <button onClick={() => update([])}>비우기</button>
      </div>
    </div>
  );
}

export function Marks() {
  const [index, set] = useState(1);
  const [column, choose] = useState('status');
  const m = new ClickHouseMergeTree({ granuleSize: 3 });
  m.bulkInsert([batch(0)]);
  const { granules } = m.parts[0];
  const g = granules[index];
  const block = Math.floor(index / 2);
  return (
    <div className="lab">
      <div className="tools">
        읽을 열 <Switch items={['status', 'latency']} value={column} onChange={choose} />
      </div>
      <div className="plot stack">
        <strong>기본 인덱스 · 첫 키를 고르세요</strong>
        <div className="mark-grid">
          {granules.map((item, i) => (
            <button key={i} aria-pressed={i === index} onClick={() => set(i)}>
              G{i}　{item.mark.join(' · ')}
            </button>
          ))}
        </div>
        <strong>선택한 열의 마크 · 블록 번호와 내부 위치</strong>
        <div className="mark-grid">
          {granules.map((_, i) => (
            <div key={i} className={'tile ' + (i === index ? 'live' : '')}>
              G{i} · 블록 {Math.floor(i / 2)} · {(i % 2) * 3}부터
            </div>
          ))}
        </div>
        <strong>{column} 열 · 두 블록에 여섯 값씩</strong>
        <div className="split">
          {[0, 1].map((n) => (
            <div key={n} className={'tile stack ' + (block === n ? 'live' : '')}>
              블록 {n}
              <div className="mark-values">
                {m.parts[0].rows.slice(n * 6, n * 6 + 6).map((r) => (
                  <span key={r.id} className={g.rows.includes(r) ? 'marked' : ''}>
                    {r[column]}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="explain">
        G{index}의 키로 묶음 번호를 정했습니다. {column} 마크가 가리키는 블록 {block}을 풀고,{' '}
        {(index % 2) * 3}번 위치에서 세 값을 가져옵니다.
      </div>
    </div>
  );
}
export function Columns() {
  const cols = ['service', 'day', 'ts', 'status', 'latency'];
  const [selected, change] = useState(['latency']);
  const rows = batch(0).slice(0, 4);
  return (
    <div className="lab">
      <div className="tools">
        SELECT{' '}
        {cols.map((c) => (
          <button
            key={c}
            aria-pressed={selected.includes(c)}
            onClick={() =>
              change(selected.includes(c) ? selected.filter((x) => x !== c) : [...selected, c])
            }
          >
            {c}
          </button>
        ))}
      </div>
      <div className="plot">
        <div className="columns">
          {cols.map((c) => (
            <div key={c} className={'tile ' + (selected.includes(c) ? 'live' : '')}>
              <b>{c}</b>
              {rows.map((r) => (
                <span key={r.ts}>{r[c]}</span>
              ))}
            </div>
          ))}
        </div>
      </div>
      <div className="explain">
        <strong>
          {selected.length}개 열 · {4 * selected.length}개 값
        </strong>
        필터 없이 같은 네 행에서 선택한 열의 값만 가져옵니다.
      </div>
    </div>
  );
}
