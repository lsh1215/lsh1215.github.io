import { Fragment, useState } from 'react';
import { analyze, InvertedIndex, SegmentEngine } from './models/es-index';
import { Switch, Meter, Player, useTrace } from './Player';

export function Analyzer() {
  const [value, set] = useState('The <b>Blue</b> Moons');
  const a = analyze(value);
  return (
    <div className="lab">
      <div className="tools">
        <label>
          원문
          <input value={value} onChange={(e) => set(e.target.value)} maxLength={120} />
        </label>
      </div>
      <div className="plot stack">
        {[
          ['태그 제거', [a.char]],
          ['토큰 분리', a.token],
          ['소문자', a.lower],
          ['불용어 제거', a.stop],
          ['어간', a.stem],
        ].map(([name, words], i) => (
          <div className="token-row" key={name}>
            <b>{name}</b>
            <div className="chips">
              {words.length
                ? words.map((w, j) => (
                    <span key={j} className={i === 4 ? 'live' : ''}>
                      {w}
                    </span>
                  ))
                : '남은 토큰 없음'}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const initial = ['blue moon', 'blue sky', 'moon moon sky', 'blue moon over the sea'];
export function Postings() {
  const [docs, change] = useState(initial),
    [query, search] = useState('blue moon'),
    [mode, combine] = useState('AND');
  const [text, edit] = useState('blue sea');
  const ix = new InvertedIndex();
  ix.bulk(docs);
  const terms = [...new Set(analyze(query).stem)];
  const hits = terms.length ? (ix.search(query, mode).at(-1).deco.ranked ?? []) : [];
  const rows = ix.snapshot().terms;
  return (
    <div className="lab">
      <div className="tools">
        <label>
          검색어
          <input
            value={query}
            style={{ width: 160 }}
            onChange={(e) => search(e.target.value)}
            maxLength={80}
          />
        </label>
        <Switch items={['AND', 'OR']} value={mode} onChange={combine} />
        <button
          onClick={() => {
            change(initial);
            search('blue moon');
            combine('AND');
          }}
        >
          예제 복원
        </button>
      </div>
      <div className="plot stack">
        <strong>원 안의 숫자는 등장 횟수입니다. 보라색 열만 검색 결과에 남습니다.</strong>
        {terms.length > 0 && docs.length > 0 && (
          <div
            className="posting-map"
            style={{
              gridTemplateColumns: `minmax(66px,1.3fr) repeat(${docs.length},minmax(38px,1fr))`,
            }}
          >
            <small>{mode}</small>
            {docs.map((_, i) => (
              <b key={i} className={hits.some((h) => h.doc === i) ? 'chosen' : ''}>
                D{i + 1}
              </b>
            ))}
            {terms.map((term) => (
              <Fragment key={term}>
                <b>{term}</b>
                {docs.map((_, i) => {
                  const tf = ix.terms.get(term)?.get(i)?.tf;
                  return (
                    <div key={i} className={hits.some((h) => h.doc === i) ? 'chosen' : ''}>
                      {tf ? <span>{tf}</span> : <i />}
                    </div>
                  );
                })}
              </Fragment>
            ))}
          </div>
        )}
      </div>
      <div className="plot split">
        <div className="stack">
          <strong>문서 · {docs.length}개</strong>
          {docs.map((doc, i) => (
            <div className={'tile ' + (hits.some((h) => h.doc === i) ? 'live' : '')} key={i}>
              <b>D{i + 1}</b>　{doc}{' '}
              {hits.some((h) => h.doc === i) && (
                <small>· BM25 {hits.find((h) => h.doc === i).score.toFixed(3)}</small>
              )}
            </div>
          ))}
        </div>
        <div className="stack">
          <strong>용어별 포스팅 · 문서와 등장 횟수</strong>
          {rows.map((r) => (
            <div className="token-row" key={r.term}>
              <button
                aria-pressed={terms.includes(r.term)}
                onClick={() =>
                  search(
                    (terms.includes(r.term)
                      ? terms.filter((t) => t !== r.term)
                      : [...terms, r.term]
                    ).join(' '),
                  )
                }
              >
                {r.term}
              </button>
              <div className="chips">
                {r.postings.map((p) => (
                  <span
                    key={p.doc}
                    className={
                      terms.includes(r.term) && hits.some((h) => h.doc === p.doc) ? 'live' : ''
                    }
                    title={'위치 ' + p.positions.join(', ')}
                  >
                    D{p.doc + 1} × {p.tf}
                  </span>
                ))}
              </div>
            </div>
          ))}
          {terms
            .filter((t) => !ix.terms.has(t))
            .map((t) => (
              <div key={t}>{t} · 문서 없음</div>
            ))}
        </div>
      </div>
      <div className="explain">
        <strong>
          {mode === 'AND' ? '교집합' : '합집합'} · {hits.length}건
        </strong>
        {hits.length
          ? hits.map((h) => 'D' + (h.doc + 1)).join(', ') + ' 순으로 일치합니다.'
          : terms.length
            ? '조건을 만족하는 문서가 없습니다.'
            : '용어 버튼을 눌러 검색어를 고르세요.'}
      </div>
      <form
        className="tools"
        onSubmit={(e) => {
          e.preventDefault();
          if (text.trim()) change([...docs, text.trim()]);
        }}
      >
        <input
          aria-label="색인할 문서"
          value={text}
          onChange={(e) => edit(e.target.value)}
          maxLength={160}
        />
        <button className="primary" disabled={!text.trim()}>
          문서 색인
        </button>
        <button
          type="button"
          onClick={() => change([...docs, initial[docs.length % initial.length]])}
        >
          예제 추가
        </button>
        <button type="button" onClick={() => change([])}>
          비우기
        </button>
      </form>
    </div>
  );
}

export function Ranking() {
  const [tf, times] = useState(3),
    [extra, pad] = useState(9),
    [b, norm] = useState(0.75),
    [k, saturate] = useState(1.2);
  const docs = ['moon sky', ('moon '.repeat(tf) + 'blue '.repeat(extra)).trim(), 'blue sky'];
  const ix = new InvertedIndex();
  ix.bulk(docs);
  ix.b = b;
  ix.k1 = k;
  const scores = docs.slice(0, 2).map((_, i) => ix.scoreDoc(i, ['moon']).score);
  return (
    <div className="lab">
      <div className="tools">
        {[
          ['D2의 moon 횟수', tf, times, 1, 10, 1],
          ['D2의 다른 단어', extra, pad, 0, 25, 1],
          ['길이 보정 b', b, norm, 0, 1, 0.05],
          ['포화 k₁', k, saturate, 0.1, 3, 0.1],
        ].map(([name, v, fn, min, max, step]) => (
          <label key={name}>
            {name}
            <input
              type="range"
              min={min}
              max={max}
              step={step}
              value={v}
              onChange={(e) => fn(+e.target.value)}
            />
            {v}
          </label>
        ))}
      </div>
      <div className="plot stack">
        {docs.map((doc, i) => (
          <div className="stack" key={i}>
            <div className="chips">
              <b>D{i + 1}</b>
              {doc.split(' ').map((w, j) => (
                <span className={w === 'moon' ? 'live' : ''} key={j}>
                  {w}
                </span>
              ))}
            </div>
            <Meter
              label={'D' + (i + 1) + ' 점수'}
              value={scores[i] || 0}
              max={Math.max(...scores)}
              text={(scores[i] || 0).toFixed(3)}
            />
          </div>
        ))}
      </div>
      <div className="explain">
        <strong>
          {Math.abs(scores[0] - scores[1]) < 1e-8
            ? '동점'
            : scores[0] > scores[1]
              ? 'D1이 앞섭니다'
              : 'D2가 앞섭니다'}
        </strong>
        세 문서 중 두 개에 moon이 있어 IDF는 0.470으로 같습니다. 현재 평균 길이는{' '}
        {ix.avgdl.toFixed(1)}입니다.
      </div>
    </div>
  );
}

const actions = {
  index: '문서 3개 색인',
  refresh: 'refresh',
  flush: 'flush',
  deleteDoc: '삭제',
  merge: 'merge',
};
const reasons = {
  index: '새 문서는 버퍼에 쌓입니다. 아래의 검색 가능한 문서 수는 아직 그대로입니다.',
  refresh: '버퍼의 문서를 검색기에 공개합니다. translog는 남습니다.',
  flush: '커밋한 작업의 로그를 정리합니다. 이 모형에서는 검색 공개를 별도로 다룹니다.',
  delete: '기존 공간을 유지한 채 검색 대상에서 뺍니다.',
  merge: '여러 세그먼트를 다시 쓰면서 삭제 표시가 있는 문서를 제외합니다.',
};
export function Segments() {
  const t = useTrace(
    () => new SegmentEngine(),
    (m) => [{ snap: m.snapshot(), kind: 'idle' }],
  );
  const {
    frame: { snap: s, kind },
    model: m,
  } = t;
  const count = s.segments.reduce((n, g) => n + g.docs.length - g.deleted.length, 0);
  function perform(op) {
    const before = m.snapshot(),
      steps = m[op](3);
    return steps.map((step) => ({
      ...step,
      note:
        op === 'merge' && before.segments.length < 2
          ? '병합할 세그먼트가 두 개 필요합니다.'
          : op === 'deleteDoc' && !step.deco.deletedDoc
            ? '검색 가능한 문서가 없습니다.'
            : undefined,
    }));
  }
  function start(demo) {
    m.reset();
    t.run(
      [
        { snap: m.snapshot(), kind: 'idle' },
        ...(demo
          ? ['index', 'refresh', 'index', 'refresh', 'deleteDoc', 'merge', 'flush'].flatMap(perform)
          : []),
      ],
      demo,
    );
  }
  return (
    <Player
      trace={t}
      stats={{
        '검색 가능': count,
        버퍼: s.buffer.length,
        세그먼트: s.segments.length,
        로그: s.translog.length,
      }}
      tools={
        <>
          <button className="primary" onClick={() => start(true)}>
            전체 과정
          </button>
          {Object.entries(actions).map(([k, v]) => (
            <button key={k} onClick={() => t.run(perform(k))}>
              {v}
            </button>
          ))}
          <button onClick={() => start(false)}>초기화</button>
        </>
      }
      caption={kind === 'idle' ? '시작' : kind}
      guide={t.frame.note ?? reasons[kind] ?? '문서 3개를 색인한 다음 refresh를 눌러 보세요.'}
    >
      <div className="stack">
        {[
          ['버퍼', s.buffer],
          ['translog', s.translog],
          ...s.segments.map((g) => [g.id, g.docs, g.deleted]),
        ].map(([k, ids, del]) => (
          <div className="token-row" key={k}>
            <b>{k}</b>
            <div className="chips">
              {ids.length
                ? ids.map((id) => (
                    <span className={del ? 'live' : ''} key={id}>
                      {del?.includes(id) ? <del>{id}</del> : id}
                    </span>
                  ))
                : '비어 있음'}
            </div>
          </div>
        ))}
      </div>
    </Player>
  );
}
