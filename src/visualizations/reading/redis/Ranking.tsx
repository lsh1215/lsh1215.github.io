import { useState } from 'react';
import './redis.css';

const players = [...'ABCDEF'].map((name, i) => ({ name, score: 10 * (i + 1) }));
const guest = { name: 'G', score: 37 };
const colors = ['#4283e8', '#9d65dd', '#15a68f', 'var(--tone)', '#ce6fc8', '#6479cd'];

function Pilot({ name }: { name: string }) {
  const i = name.charCodeAt(0) - 65;
  const helmets = ['M1 5V1H3V3H9V1H11V5Z', 'M1 5V3H3V1H9V3H11V5Z', 'M2 5V2H4V3H5V0H7V3H8V2H10V5Z'];
  return (
    <svg width="26" height="26" viewBox="0 0 12 12" aria-hidden="true" fill={colors[i]}>
      <path d={helmets[i % helmets.length]} />
      <path d="M1 4H11V5H12V8H11V10H9V11H3V10H1V8H0V5H1Z" />
      <path fill="#17202e" d="M2 5H10V9H2Z" />
      <path fill="#f1f6ff" d="M3 6H4V8H3ZM8 6H9V8H8Z" />
    </svg>
  );
}

function Stages({
  labels,
  active,
  select,
  title,
}: {
  labels: string[];
  active: number;
  select: (index: number) => void;
  title: string;
}) {
  return (
    <div className="rz-controls" role="group" aria-label={title}>
      {labels.map((label, i) => (
        <button type="button" key={label} aria-pressed={active === i} onClick={() => select(i)}>
          {label}
        </button>
      ))}
    </div>
  );
}

export function Ranking() {
  const [reverse, setReverse] = useState(0);
  const order = reverse ? [...players].reverse() : players;
  const rank = order.findIndex((p) => p.name === 'D');
  return (
    <figure className="rz-plate rz-ranking" aria-label="점수순으로 정렬한 게임 순위표">
      <Stages
        title="순위 기준"
        labels={['낮은 점수부터', '높은 점수부터']}
        active={reverse}
        select={setReverse}
      />
      <div
        className="rz-board"
        role="img"
        aria-label={order.map(({ name, score }, i) => `${i}번 ${name} ${score}점`).join(', ')}
      >
        <div className="rz-scale">
          <b>{reverse ? 'ZREVRANK' : 'ZRANK'}</b>
          <div>
            <span>35점</span>
          </div>
          <b>점수</b>
        </div>
        <div className="rz-field">
          {order.map((_, i) => (
            <div className="rz-slot" key={i}>
              {i}
            </div>
          ))}
          {players.map((p) => (
            <div
              key={p.name}
              className="rz-racer"
              data-name={p.name}
              style={{
                transform: `translateY(${100 * order.indexOf(p)}%)`,
                transitionDelay: `${players.indexOf(p) * 45}ms`,
              }}
            >
              <b>
                <Pilot name={p.name} />
                {p.name}
              </b>
              <div>
                <span style={{ width: (p.score / 60) * 100 + '%' }} />
              </div>
              <b>{p.score}</b>
            </div>
          ))}
        </div>
      </div>
      <figcaption aria-live="polite">
        <strong>D · 40점</strong> {reverse ? 'ZREVRANK' : 'ZRANK'}는 {rank}입니다.
        {reverse ? ` 게임 화면에는 ${rank + 1}위로 표시합니다.` : ' D보다 점수가 낮은 사람이 세 명입니다.'}
      </figcaption>
    </figure>
  );
}

const cuts = ['처음', 'G 추가', 'G 삭제'];
const explanations = [
  '이름과 점수를 한 덩어리에 번갈아 담습니다. D 앞에는 세 명이 있습니다.',
  '37점인 G가 C와 D 사이에 들어갑니다. 일곱 명이 되면서 사전과 스킵 리스트를 함께 씁니다.',
  'G가 빠지면 C와 D가 다시 이웃합니다. 여섯 명으로 줄어도 두 자료구조는 남습니다.',
];

export function SeventhPlayer() {
  const [step, set] = useState(0);
  const expanded = step !== 0;
  const all = [...players, guest];
  const sorted = (step === 1 ? [...all] : [...players]).sort((a, b) => a.score - b.score);
  const rank = sorted.findIndex((p) => p.name === 'D');
  const encoding = expanded ? 'skiplist' : 'listpack';
  const x = (idx: number) => ((idx + 0.5) / sorted.length) * 100;

  return (
    <figure
      className="rz-plate rz-guest"
      data-expanded={expanded}
      aria-label="일곱 번째 참가자와 인코딩 전환"
    >
      <Stages title="같은 순위표의 세 시점" labels={cuts} active={step} select={set} />
      <div className="rz-summary" aria-live="polite" aria-atomic="true">
        <b>{sorted.length}명</b>
        <strong>{encoding}</strong>
        <b>ZRANK D = {rank}</b>
      </div>
      <div
        className="rz-storage"
        role="img"
        aria-label={`${expanded ? '사전과 스킵 리스트' : '연속 공간'}. 점수순으로 ${sorted.map((p) => p.name + ' ' + p.score + '점').join(', ')}`}
      >
        <div className="rz-index">
          {expanded ? '사전에서 D를 찾으면 40점' : '멤버와 점수가 붙어 있는 연속 공간'}
        </div>
        {all.map((p) => {
          const idx = sorted.indexOf(p);
          return (
            <div
              className="rz-node"
              key={p.name}
              data-name={p.name}
              data-hidden={idx < 0}
              data-linked={expanded && idx >= 0 && idx < sorted.length - 1}
              style={{ left: x(idx < 0 ? 3 : idx) + '%', width: 100 / sorted.length + '%' }}
            >
              {expanded && 'BDF'.includes(p.name) && (
                <i style={{ width: 100 * (p.name === 'B' ? rank - idx : sorted.length - 1 - idx) + '%' }} />
              )}
              <div>
                <b>{p.name}</b>
                <span>{p.score}</span>
              </div>
              <small>{idx >= 0 ? idx : null}</small>
            </div>
          );
        })}
      </div>
      <div className="rz-range">
        35점 이상
        {sorted
          .filter((p) => p.score >= 35)
          .map((p) => (
            <b key={p.name} data-name={p.name}>
              {p.name}
            </b>
          ))}
      </div>
      <figcaption aria-live="polite">{explanations[step]}</figcaption>
    </figure>
  );
}
