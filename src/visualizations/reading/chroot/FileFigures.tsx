import { useState } from 'react';
import './chroot.css';

function Binary({ missing, loader }: { missing?: boolean; loader?: boolean }) {
  return (
    <svg
      width="45"
      height="46"
      viewBox="0 0 48 50"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path
        d="M5 2h23l12 12v31H5Z"
        strokeDasharray={missing ? '4 3' : undefined}
        fill="currentColor"
        fillOpacity=".08"
      />
      <path d="M28 2v12h12M11 11h10M11 16h7" />
      {loader ? (
        <g transform="translate(22 29)">
          <circle r="7" />
          <circle r="2" />
          {[0, 45, 90, 135].map((angle) => (
            <path key={angle} transform={`rotate(${angle})`} d="M0 -10v3M0 7v3" strokeWidth="3" />
          ))}
        </g>
      ) : (
        <path d="M16 23l-6 6 6 6M28 23l6 6-6 6M24 22l-4 14" />
      )}
      {missing && (
        <g>
          <circle cx="37" cy="39" r="10" fill="#45222b" />
          <path d="M33 35l8 8M33 43l8-8" strokeWidth="2.8" />
        </g>
      )}
    </svg>
  );
}

function Join({ stopped }: { stopped?: boolean }) {
  return (
    <svg
      className="cr-join"
      viewBox="0 0 60 18"
      preserveAspectRatio="none"
      stroke="currentColor"
      strokeWidth="1.8"
      fill="none"
      aria-hidden="true"
    >
      <path d={stopped ? 'M0 9H28M28 2v14' : 'M0 9H57M47 2l10 7-10 7'} vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

export function Failures() {
  return (
    <figure className="cr-figure cr-fail" aria-label="실행 파일과 동적 로더가 누락된 경우 비교">
      {[false, true].map((missing) => (
        <div key={String(missing)} className="cr-attempt">
          <div className={missing ? 'cr-stop' : 'cr-found'}>
            <Binary missing={missing} />
            <b>{missing ? '/bin/ls' : '/bin/busybox'}</b>
            {missing ? '파일 없음' : '파일 열림'}
          </div>
          <Join stopped={missing} />
          <div className={missing ? '' : 'cr-stop'}>
            {!missing ? (
              <Binary loader missing />
            ) : (
              <svg
                width="45"
                height="46"
                viewBox="0 0 45 46"
                fill="none"
                stroke="currentColor"
                aria-hidden="true"
              >
                <circle cx="22" cy="23" r="16" strokeDasharray="3 3" />
                <path d="M15 23h14" strokeWidth="2" />
              </svg>
            )}
            <b>로더</b>
            {missing ? '조회 전' : '파일 없음'}
          </div>
          <strong>ENOENT</strong>
        </div>
      ))}
      <figcaption>
        두 경우 모두 프로그램이 시작되기 전에 멈춥니다. 첫 줄은 로더를 복사하기 전, 둘째 줄은 ls 링크를 만들기
        전입니다.
      </figcaption>
    </figure>
  );
}

export function Links() {
  const [linked, setLinked] = useState(true);
  return (
    <figure className="cr-figure cr-links" aria-label="심볼릭 링크와 실행 파일">
      <div className="cr-choices" role="group" aria-label="새 루트의 /bin/ls">
        {['링크 없음', '링크 생성'].map((title, i) => (
          <button key={i} type="button" aria-pressed={linked === !!i} onClick={() => setLinked(!!i)}>
            {title}
          </button>
        ))}
      </div>
      <div className="cr-directory">
        <strong>/bin</strong>
        <div className={linked ? 'cr-found' : 'cr-stop'}>
          <svg
            width="45"
            height="46"
            viewBox="0 0 48 50"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <rect
              x="3"
              y="5"
              width="42"
              height="40"
              rx="8"
              strokeDasharray={linked ? undefined : '4 4'}
              fill="currentColor"
              fillOpacity=".1"
            />
            {linked ? (
              <path d="M20 24l-5 5a5 5 0 0 0 7 7l6-6q3-3 0-7M28 26l5-5a5 5 0 0 0-7-7l-6 6q-3 3 0 7M20 29l8-8" />
            ) : (
              <path d="M17 18l14 14M17 32l14-14" />
            )}
          </svg>
          <b>ls</b>
          {linked ? '심볼릭 링크' : '없음'}
        </div>
        <div className="cr-target">
          {linked ? 'busybox' : '연결 없음'}
          <Join stopped={!linked} />
        </div>
        <div className="cr-found">
          <Binary />
          <b>busybox</b>실행 파일
        </div>
      </div>
      <figcaption aria-live="polite">
        {linked
          ? '/bin/ls를 열면 링크에 적힌 busybox를 같은 디렉터리에서 찾습니다. BusyBox는 호출 이름 ls를 보고 목록을 출력합니다.'
          : '/bin/ls는 없지만 /bin/busybox ls는 여전히 동작합니다. 링크를 만들면 새 실행 파일도 생길까요?'}
      </figcaption>
    </figure>
  );
}

export function Inode() {
  const [edited, setEdited] = useState(false);
  const value = edited ? 'AGAIN' : 'BOX';
  return (
    <figure className="cr-figure cr-inode" aria-label="두 경로가 가리키는 하나의 파일">
      <div className="cr-methods">
        <div>
          바깥에서 쓰기<b>/srv/box/etc/banner</b>
        </div>
        <div>
          안에서 읽기<b>/etc/banner</b>
        </div>
      </div>
      <svg
        className="cr-merge"
        viewBox="0 0 320 40"
        preserveAspectRatio="none"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        aria-hidden="true"
      >
        <path
          vectorEffect="non-scaling-stroke"
          d="M80 0v8Q80 19 91 19H149Q160 19 160 30V40M240 0v8Q240 19 229 19H171Q160 19 160 30"
        />
      </svg>
      <div className="cr-disk">
        <svg
          width="52"
          height="58"
          viewBox="0 0 52 58"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          aria-hidden="true"
        >
          <path d="M3 10v37a23 9 0 0 0 46 0V10" fill="currentColor" fillOpacity=".09" />
          <ellipse cx="26" cy="10" rx="23" ry="9" fill="currentColor" fillOpacity=".2" />
          <ellipse cx="26" cy="10" rx="7" ry="3" />
          <path d="M3 22a23 9 0 0 0 46 0M3 34a23 9 0 0 0 46 0" />
          <path d="M12 34v3m0 10v3" strokeWidth="4" />
        </svg>
        <span>
          장치 <b>84</b>
          <br />
          inode <b>277682</b>
        </span>
        <strong key={value}>{value}</strong>
      </div>
      <button type="button" onClick={() => setEdited(!edited)}>
        {edited ? 'BOX로 되돌리기' : '바깥에서 AGAIN 쓰기'}
      </button>
      <figcaption aria-live="polite">
        안쪽에서 읽은 값은 {value}입니다. 바깥의 /etc/banner는 별개의 파일이라 여전히 HOST입니다.
      </figcaption>
    </figure>
  );
}
