import { getOrdersState, ordersPerPod } from './orders-model';
import './pod-figures.css';

function Receipt() {
  return (
    <svg
      width="17"
      height="22"
      viewBox="0 0 20 26"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinejoin="round"
    >
      <path d="M2 1h11l5 5v18l-4-2-4 2-4-2-4 2ZM13 1v5h5M6 10h8M6 14h8M6 18h5" />
    </svg>
  );
}

export function LoadSplit() {
  const before = getOrdersState(1);
  const after = getOrdersState(2);
  return (
    <figure className="pod-plate load-split">
      {[before, after].map((state) => {
        const share = state.perPod / ordersPerPod;
        return (
          <div className="split-row" key={state.target}>
            <div className="split-head">
              <strong>
                {state === before ? '확장 전' : '확장 후'} · Pod {state.target}개
              </strong>
              <span>한 개당 {state.perPod}건/초</span>
            </div>
            <div className="split-bars">
              {state.servers.flatMap((server) =>
                server.pods.map(
                  (pod) =>
                    pod && (
                      <div className="split-pod" key={pod} style={{ gridColumn: 'span ' + share }}>
                        <div className="split-name">
                          <b>{pod}</b> 서버 {server.name}
                        </div>
                        <div className="split-orders">
                          {Array.from({ length: share }, (_, i) => (
                            <span key={i}>
                              <Receipt />
                              {ordersPerPod}건
                            </span>
                          ))}
                        </div>
                      </div>
                    ),
                ),
              )}
            </div>
          </div>
        );
      })}
      <figcaption>
        영수증 하나는 주문 {ordersPerPod}건입니다. 같은 {after.rate}건을 확장 전에는 두 묶음씩, 확장 후에는 한 묶음씩 받습니다.
      </figcaption>
    </figure>
  );
}

function PodStamp({ pod, uid }: { pod: string; uid: string }) {
  return (
    <div className="pod-stamp">
      <svg
        viewBox="0 0 48 50"
        fill="none"
        aria-hidden="true"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      >
        <path d="M3 13 24 2 45 13 24 24Z" fill="currentColor" fillOpacity=".24" />
        <path d="M3 13v23l21 11V24Z" fill="currentColor" fillOpacity=".08" />
        <path d="M45 13v23L24 47V24Z" fill="currentColor" fillOpacity=".16" />
        <path d="M14 7.5 34 19v8l4-2v-8L18 5M9 27l9 5m-9-1 6 3" />
      </svg>
      <span>
        <b>{pod}</b>
        <small>UID {uid}</small>
      </span>
    </div>
  );
}

export function PodIdentity() {
  return (
    <figure className="pod-plate pod-identity">
      {([false, true] as const).map((replace) => (
        <div className="uid-case" key={String(replace)}>
          <div className="uid-label">
            <strong>{replace ? 'Pod 교체' : '컨테이너 재시작'}</strong>
            <span>{replace ? '새 UID 발급' : 'UID 유지'}</span>
          </div>
          <PodStamp pod="P1" uid="a18f" />
          <div className="uid-change">
            <span>{replace ? '새 Pod 생성' : '다시 실행'}</span>
            <svg
              aria-hidden="true"
              viewBox="0 0 100 16"
              preserveAspectRatio="none"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
            >
              <path d={replace ? 'M1 8H38 M62 8H98' : 'M1 8H98'} />
              <path d="M90 2L98 8 90 14" />
              {replace && <path d="M46 2L40 14 M57 2L51 14" stroke="var(--viz-red)" />}
            </svg>
          </div>
          {replace ? <PodStamp pod="P5" uid="b72e" /> : <PodStamp pod="P1" uid="a18f" />}
        </div>
      ))}
      <figcaption>
        UID는 앞 네 글자만 표시한 예시입니다. 위쪽에서는 P1이 남고, 아래쪽에서는 새로 만든 P5가 주문을
        받습니다.
      </figcaption>
    </figure>
  );
}
