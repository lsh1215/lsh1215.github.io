import './redis.css';

function Link() {
  return (
    <span className="rz-link" aria-hidden="true">
      <svg width="10" height="12" viewBox="0 0 10 12">
        <path d="M1 1L8 6L1 11" fill="none" stroke="currentColor" strokeWidth="2" />
      </svg>
    </span>
  );
}

export function Collision() {
  return (
    <figure className="rz-plate rz-chain">
      <div role="img" aria-label="버킷 1에서 B를 먼저 확인하고 다음 항목 A를 찾습니다.">
        <div className="rz-buckets">
          {[0, 1, 2, 3].map((i) => (
            <b key={i}>{i}</b>
          ))}
        </div>
        <Link />
        <div className="rz-entry">
          <b>B</b>
          <span>해시 5</span>
          <small>다음 항목</small>
        </div>
        <Link />
        <div className="rz-entry rz-hit">
          <b>A</b>
          <span>해시 1</span>
          <small>일치</small>
        </div>
      </div>
      <figcaption>
        1번 버킷에서 A를 찾을 때는 B를 먼저 읽습니다. 버킷 번호가 같아도 두 이름은 구별됩니다.
      </figcaption>
    </figure>
  );
}

export function SpanJump() {
  return (
    <figure className="rz-plate rz-jump">
      <div
        role="img"
        aria-label="맨 위층에서 시작점부터 D까지 한 번에 이동합니다. 아래층의 연결 네 개에 해당하므로 span은 4입니다."
      >
        <div className="rz-express">
          <b>span = 4</b>
          <Link />
        </div>
        <div className="rz-stops">
          {['시작', 'A', 'B', 'C', 'D'].map((name, i) => (
            <div key={name} data-name={name}>
              <b>{name}</b>
              {i > 0 && <span>{10 * i}점</span>}
            </div>
          ))}
        </div>
        <div className="rz-hops">
          {[1, 2, 3, 4].map((n) => (
            <span key={n}>{n}칸</span>
          ))}
        </div>
      </div>
      <figcaption>
        위층에서 D까지 한 번에 건넌 거리는 맨 아래층의 네 칸입니다. 첫 멤버의 번호가 0이므로 D의 ZRANK는 4에서
        1을 뺀 3입니다.
      </figcaption>
    </figure>
  );
}

export function ByteLimit() {
  return (
    <figure className="rz-plate rz-bytes">
      {[14, 15].map((n) => {
        const bytes = n * 3;
        return (
          <div key={n}>
            <div className="rz-summary">
              <b>‘한’ {n}개</b>
              <span>{bytes}바이트</span>
              <strong>{bytes > 44 ? 'raw' : 'embstr'}</strong>
            </div>
            <div className="rz-ruler" aria-hidden="true">
              {Array.from({ length: 45 }, (_, i) => (
                <span key={i} data-full={i < bytes} />
              ))}
            </div>
          </div>
        );
      })}
      <figcaption>
        작은 칸 하나가 1바이트입니다. ‘한’을 한 번 더 쓰면 마지막 세 칸을 채우면서 44바이트 경계를 한 칸
        넘어섭니다.
      </figcaption>
    </figure>
  );
}
