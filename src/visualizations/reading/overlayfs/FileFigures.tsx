import { useState } from 'react';
import './files.css';

function Steps({
  title,
  labels,
  current,
  select,
}: {
  title: string;
  labels: string[];
  current: number;
  select: (index: number) => void;
}) {
  return (
    <div className="ofs-steps" role="group" aria-label={title}>
      {labels.map((label, index) => (
        <button key={label} type="button" aria-pressed={current === index} onClick={() => select(index)}>
          {label}
        </button>
      ))}
    </div>
  );
}

const copyNotes = [
  '아직 쓰기 레이어에 파일이 없습니다. 읽을 때는 아래의 원본을 사용합니다.',
  '기존 내용을 남겨야 하니 쓰기 레이어에 1 GB짜리 파일을 통째로 복사합니다.',
  '위쪽 복사본에서 한 바이트만 바꿉니다. 아래 원본은 그대로입니다.',
  '다른 위치를 한 바이트 더 고칩니다. 위에 이미 파일이 있어 다시 복사할 필요가 없습니다.',
];

function FileStrip({ stage }: { stage: number }) {
  return (
    <div className="ofs-strip" aria-hidden="true">
      {Array.from({ length: 20 }, (_, i) => {
        const mark = (stage >= 2 && i === 8) || (stage === 3 && i === 14);
        return (
          <span key={i} className={stage === 1 ? 'ofs-lift' : ''} style={{ animationDelay: i * 25 + 'ms' }}>
            {mark && <i />}
          </span>
        );
      })}
    </div>
  );
}

export function CopyCost() {
  const [step, setStep] = useState(0);
  return (
    <figure className="ofs-plate ofs-copy">
      <Steps
        title="같은 파일에 두 번 쓰기"
        labels={['열기 전', '쓰기용 열기', '첫 수정', '두 번째 수정']}
        current={step}
        select={setStep}
      />
      <div className="ofs-key">
        <b>A의 쓰기 레이어</b>
        <span>{step === 0 ? '파일 없음' : step === 1 ? '1 GB 복사' : '총 ' + (step - 1) + ' B 수정'}</span>
      </div>
      <div className="ofs-slot">{step > 0 && <FileStrip stage={step} />}</div>
      <div className="ofs-slot">
        <FileStrip stage={-1} />
      </div>
      <div className="ofs-key">
        <b>이미지 원본</b>
        <span>1 GB</span>
      </div>
      <figcaption>
        <div aria-live="polite">{copyNotes[step]}</div>
        <small>파일 전체를 복사하는 예입니다. 주황색 선은 수정한 위치를 확대해 표시합니다.</small>
      </figcaption>
    </figure>
  );
}

function FileIcon({ value }: { value: string | null }) {
  return (
    <span className="ofs-file" data-value={value}>
      <svg viewBox="0 0 24 29" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
        <path
          d="M2 1H15L22 8V27H2Z"
          fill="currentColor"
          fillOpacity=".13"
          strokeDasharray={value ? undefined : '3 3'}
        />
        {value && <path d="M15 1V8H22M6 12H18M6 16H18M6 20H13" />}
      </svg>
      {value ?? '없음'}
    </span>
  );
}

const changes = [
  'A에서 color만 바꿨습니다. note는 양쪽 모두 없습니다.',
  '이미지에 없던 note를 A에서 만들었습니다. 변경 목록에 A로 표시됩니다.',
  '방금 만든 note를 지웠습니다. 이미지와 다시 같아져 목록에서 빠집니다.',
  '이미지에는 여전히 color가 있습니다. A에서만 없어졌으므로 D가 남습니다.',
];

export function DiffLab() {
  const [step, setStep] = useState(1);
  const files = [
    { name: 'color', base: 'blue', current: step === 3 ? null : 'green' },
    { name: 'note', base: null, current: step === 1 ? 'memo' : null },
  ];

  return (
    <figure className="ofs-plate ofs-diff">
      <Steps
        title="컨테이너 A의 변경 시점"
        labels={['color 수정', 'note 생성', 'note 삭제', 'color 삭제']}
        current={step}
        select={setStep}
      />
      <table className="ofs-table" aria-label="이미지와 컨테이너 A의 파일 비교">
        <thead>
          <tr>
            <th>경로</th>
            <th>이미지</th>
            <th>현재 A</th>
            <th>docker diff</th>
          </tr>
        </thead>
        <tbody>
          {files.map(({ name, base, current }) => {
            const code = base === current ? '' : !base ? 'A' : !current ? 'D' : 'C';
            return (
              <tr key={name}>
                <th scope="row">/app/{name}</th>
                <td>
                  <FileIcon value={base} />
                </td>
                <td>
                  <FileIcon value={current} />
                </td>
                <td>
                  <span key={code} className="ofs-status" data-code={code}>
                    {code ? code + ' ' + { A: '추가', D: '삭제', C: '변경' }[code] : '표시 없음'}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <figcaption>
        <div aria-live="polite">{changes[step]}</div>
        <small>두 파일만 비교합니다. 부모 디렉터리 /app은 생략했습니다.</small>
      </figcaption>
    </figure>
  );
}

export function Lookup() {
  return (
    <figure className="ofs-plate ofs-lookup">
      <div className="ofs-pair">
        {[false, true].map((hidden) => {
          const accent = hidden ? 'var(--viz-red)' : 'var(--viz-blue)';
          return (
            <div key={String(hidden)}>
              <b>{hidden ? 'A에서 삭제한 뒤' : '처음 실행한 A'}</b>
              <svg
                viewBox="0 0 272 164"
                strokeWidth="1.5"
                fill="none"
                strokeLinejoin="round"
                role="img"
                aria-label={
                  hidden ? '위쪽의 삭제 표시에서 조회가 끝납니다.' : '위쪽이 비어 아래쪽 파일을 찾습니다.'
                }
              >
                <path d="M32 17V139" stroke="var(--viz-edge)" strokeDasharray="4 4" />
                <path d={hidden ? 'M32 17V77H60' : 'M32 17V139H60'} stroke={accent} />
                {!hidden && <path d="M32 77H60M54 71L60 77L54 83" stroke={accent} />}
                <path d={hidden ? 'M54 71L60 77L54 83' : 'M54 133L60 139L54 145'} stroke={accent} />
                <circle cx="32" cy="17" r="9" fill="var(--paper)" stroke={accent} />
                <path d="M39 24L45 30" strokeWidth="3" stroke={accent} />
                <text x="66" y="23" fill="var(--viz-text)" fontSize="17">
                  /app/color
                </text>
                <g transform="translate(66 52)">
                  <rect
                    width="197"
                    height="49"
                    rx="8"
                    stroke={hidden ? accent : 'var(--viz-wire)'}
                    strokeDasharray={hidden ? undefined : '5 4'}
                    fill={hidden ? 'var(--viz-red-bg)' : 'var(--paper)'}
                  />
                  <text x="12" y="30" fill="var(--viz-text)" fontSize="16">
                    위쪽
                  </text>
                  {hidden && (
                    <>
                      <circle cx="78" cy="24" r="11" fill={accent} />
                      <path d="M72 24H84" stroke="var(--viz-red-bg)" strokeWidth="3" />
                    </>
                  )}
                  <text x="100" y="30" fill={hidden ? accent : 'var(--soft)'} fontSize="16">
                    {hidden ? 'whiteout' : '비어 있음'}
                  </text>
                </g>
                <g transform="translate(66 116)">
                  <rect width="197" height="46" rx="8" stroke="var(--viz-blue)" fill="var(--viz-blue-bg)" />
                  <text x="12" y="29" fill="var(--viz-text)" fontSize="16">
                    아래쪽
                  </text>
                  <path d="M81 11H94L100 17V35H81ZM94 11V17H100M85 23H96M85 28H93" stroke="var(--viz-blue)" />
                  <text x="111" y="29" fill="var(--viz-blue)" fontSize="17">
                    blue
                  </text>
                </g>
              </svg>
              <strong style={{ color: accent }}>{hidden ? '파일 없음' : 'blue'}</strong>
            </div>
          );
        })}
      </div>
      <figcaption>
        실선은 파일 이름을 찾는 순서입니다. 삭제 표시를 만나면 아래쪽에 원본이 있어도 조회를 끝냅니다.
      </figcaption>
    </figure>
  );
}

export function VolumeMount() {
  const [step, setStep] = useState(0);
  const mounted = step !== 1;
  return (
    <figure className="ofs-plate ofs-volume">
      <Steps
        title="같은 볼륨을 순서대로 연결하기"
        labels={['첫 실행', '자동 삭제', '두 번째 실행']}
        current={step}
        select={setStep}
      />
      <div className="ofs-mount">
        <div className="ofs-device">
          <svg
            viewBox="0 0 90 74"
            stroke={mounted ? 'var(--viz-blue)' : 'var(--viz-wire)'}
            strokeLinejoin="round"
            fill="none"
            strokeWidth="1.8"
            aria-hidden="true"
          >
            <g key={step} className="ofs-box" strokeDasharray={mounted ? undefined : '4 4'}>
              <path d="M5 20L64 5L85 16L26 32Z" fill="var(--viz-blue-bg)" />
              <path d="M5 20L26 32V70L5 58Z" fill="var(--viz-blue-depth)" />
              <path d="M26 32L85 16V54L26 70Z" fill="var(--viz-blue-bg)" />
              {mounted && (
                <path d="M16 28V62M10 37L21 43M10 46L21 52M35 36V61M45 33V58M55 30V55M65 28V53M75 25V50" />
              )}
            </g>
          </svg>
          <b>{['첫 컨테이너', '컨테이너 없음', '새 컨테이너'][step]}</b>
          <span>{['green 쓰기', '연결 해제', 'green 읽기'][step]}</span>
        </div>
        <div className="ofs-cable">
          <span>{mounted ? '/data' : '미연결'}</span>
          <svg
            viewBox="0 0 100 18"
            preserveAspectRatio="none"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <path
              d={mounted ? 'M0 9H100' : 'M0 9H35M65 9H100'}
              strokeDasharray={mounted ? undefined : '4 4'}
            />
            {mounted && (
              <path
                key={step}
                className="ofs-transfer"
                d={step === 0 ? 'M0 9H100' : 'M100 9H0'}
                stroke="var(--viz-green)"
                strokeWidth="6"
              />
            )}
            <path
              d={step === 0 ? 'M90 2L99 9L90 16' : step === 2 ? 'M10 2L1 9L10 16' : 'M48 2L42 16M58 2L52 16'}
            />
          </svg>
        </div>
        <div className="ofs-device">
          <svg viewBox="0 0 90 74" fill="var(--viz-green-bg)" stroke="var(--viz-green)" strokeWidth="1.7" aria-hidden="true">
            {[45, 29, 13].map((y) => (
              <g key={y} transform={'translate(45 ' + y + ')'}>
                <path d="M-34 0V16A34 10 0 0 0 34 16V0" />
                <ellipse rx="34" ry="10" fill="#a4e8da" />
                <circle cx="-21" cy="14" r="1.6" fill="var(--viz-green)" />
              </g>
            ))}
          </svg>
          <b>같은 볼륨</b>
          <span>color · green</span>
        </div>
      </div>
      <figcaption aria-live="polite">
        {
          [
            '첫 컨테이너가 /data/color에 쓴 값은 연결된 볼륨에 저장됩니다.',
            '명령이 끝나면 --rm이 첫 컨테이너를 지웁니다. 미리 만든 볼륨은 남습니다.',
            '두 번째 컨테이너가 같은 볼륨을 /data에 연결해 green을 읽습니다. 이 컨테이너도 명령이 끝나면 삭제됩니다.',
          ][step]
        }
      </figcaption>
    </figure>
  );
}
