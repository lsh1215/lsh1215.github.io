import { useState } from 'react';
import { InvertedIndex } from '../../models/es-index';
import './search.css';

export function Positions() {
  const versions = ['밤 바다 밤', '밤 산 바다 밤', '밤 바다가 보인다'];
  return (
    <figure className="esr" aria-label="첫 제목을 고쳤을 때의 위치 비교">
      <strong>D1에서 ‘밤 바다’ 찾기</strong>
      {versions.map((title) => {
        const words = title.split(' ');
        const both = words.includes('바다');
        const adjacent = words.some((word, i) => word === '밤' && words[i + 1] === '바다');
        return (
          <div className="esr-case" key={title}>
            <div className="esr-words">
              {words.map((word, i) => (
                <span key={i} data-term={word}>
                  <small>{i + 1}</small>
                  {word}
                </span>
              ))}
              <svg
                aria-hidden="true"
                viewBox="0 0 100 14"
                preserveAspectRatio="none"
                fill="none"
                stroke={adjacent ? 'var(--viz-green)' : 'var(--viz-orange)'}
                strokeWidth="1.7"
              >
                <path d="M1 1V6Q1 9 7 9H98M89 5L98 9 89 13" />
              </svg>
            </div>
            <div className="esr-tests">
              <span data-pass={both}>AND {both ? '일치' : '탈락'}</span>
              <span data-pass={adjacent}>구문 {adjacent ? '일치' : '탈락'}</span>
            </div>
          </div>
        );
      })}
      <figcaption>
        첫 ‘밤’ 바로 다음 칸을 보세요. ‘산’이 끼면 ‘바다’가 3번으로 밀립니다. ‘바다가’는 2번에 있어도 ‘바다’와
        다른 단어입니다.
      </figcaption>
    </figure>
  );
}

export function LengthScore() {
  const [extra, setExtra] = useState(0);
  const ix = new InvertedIndex();
  ix.bulk(['밤 바다 밤' + ' 파도'.repeat(extra), '밤 산', '낮 바다', '낮 산']);
  const scores = [0, 1].map((doc) => ix.scoreDoc(doc, ['밤']).score);
  return (
    <figure className="esr" aria-label="문서 길이에 따른 BM25 점수">
      <div className="esr-head">
        <strong>‘밤’ 검색 순위</strong>
        <span>평균 {ix.avgdl.toFixed(2)}단어</span>
      </div>
      <label className="esr-slider">
        D1에 ‘파도’ 추가
        <input
          aria-label="D1에 추가할 파도 개수"
          type="range"
          min="0"
          max="12"
          value={extra}
          onChange={(e) => setExtra(Number(e.target.value))}
        />
        <b>{extra}개</b>
      </label>
      {scores.map((score, i) => (
        <div key={i} className="esr-score">
          <span>
            D{i + 1} · {i ? 2 : 3 + extra}단어
          </span>
          <div>
            <div style={{ width: (score / 1.3) * 100 + '%' }} />
          </div>
          <b>{score.toFixed(3)}</b>
        </div>
      ))}
      <div className="esr-feedback" role="status">
        <strong>1위 · {scores[0] > scores[1] ? 'D1' : 'D2'}</strong>
        <span>‘밤’은 D1에 두 번, D2에 한 번 나옵니다.</span>
      </div>
      <figcaption>네 제목의 평균 길이를 매번 다시 계산합니다. k₁은 1.2, b는 0.75로 고정했습니다.</figcaption>
    </figure>
  );
}

export function Publication() {
  return (
    <figure className="esr" aria-label="밤 바다를 검색할 때 D1의 공개와 커밋 시점">
      <strong>새 글 D1을 저장한 뒤</strong>
      <div className="esr-events">
        {['색인 직후', 'refresh 후', 'flush 후'].map((label, i) => (
          <div key={label}>
            <b>{label}</b>
            <svg
              viewBox="0 0 88 70"
              width="88"
              aria-hidden="true"
              fill="none"
              strokeWidth="1.7"
              strokeLinejoin="round"
            >
              <path
                d="M12 7h32l11 11v43H12ZM44 7v11h11M21 25h23M21 33h16M21 41h21"
                fill={i ? 'var(--viz-violet-bg)' : 'var(--surface)'}
                stroke={i ? 'var(--viz-violet)' : 'var(--soft)'}
                strokeDasharray={i ? undefined : '4 3'}
              />
              <g stroke={i ? 'var(--viz-green)' : 'var(--soft)'} strokeWidth="3.2">
                <circle cx="56" cy="40" r="14" fill="var(--viz-green-bg)" fillOpacity=".77" />
                <path d="M66 50l12 12" />
              </g>
              {i === 2 && <path d="M48 41l5 5 10-12" stroke="var(--viz-green)" strokeWidth="3" />}
            </svg>
            <span data-pass={i > 0}>{i ? '검색 가능' : '검색 불가'}</span>
            <small>{i === 2 ? '커밋 완료' : '커밋 전'}</small>
          </div>
        ))}
      </div>
      <figcaption>
        세 동작을 순서대로 한 번씩 실행한 예입니다. 가운데부터 검색 결과에 D1이 보입니다. 마지막 체크 표시는
        Lucene 커밋을 뜻합니다.
      </figcaption>
    </figure>
  );
}
