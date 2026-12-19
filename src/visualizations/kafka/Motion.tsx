import { useEffect, useRef, useState } from 'react';
import { playback, distribution, transfer, replication } from './scenes';
import './motion.css';

const films = {
  log: {
    title: '큐의 ACK와 로그의 오프셋 커밋',
    render: playback,
    duration: 12,
    cuts: [
      [0, '전달', '두 소비자가 40번을 받습니다. 아직 처리 완료 신호를 보내지 않았습니다.'],
      [
        2,
        '처리 완료',
        '40~42번을 차례로 처리합니다. 위에서는 ACK를 받은 항목이 빠지고, 아래에서는 다음 위치가 43까지 이동합니다.',
      ],
      [
        7.6,
        '되감기',
        'Kafka 소비자가 seek(40)을 호출합니다. 읽을 위치만 40으로 돌아가고, 저장된 커밋은 43입니다.',
      ],
      [
        9.6,
        '재생',
        'Kafka는 40번을 다시 전달합니다. 일반 큐에는 ACK가 끝난 40번을 다시 요청할 위치가 없습니다.',
      ],
    ],
  },
  groups: {
    title: '프로듀서의 키 선택부터 컨슈머 그룹별 커밋까지',
    render: distribution,
    duration: 38,
    cuts: [
      [
        0,
        '키 분배',
        '프로듀서가 키의 해시값을 파티션 수 3으로 나눈 나머지를 구합니다. 키 x의 M1은 P1, 키 y의 M2는 P0에 들어갑니다.',
      ],
      [
        4,
        '로그 적재',
        'M3와 M6도 키가 x입니다. P1에는 M1, M3, M6가 순서대로 쌓이고 브로커가 0, 1, 2를 부여합니다.',
      ],
      [
        12,
        '두 그룹',
        'P1을 확대합니다. A와 B는 각각 M1을 읽고 처리한 뒤 다음 위치 1을 커밋합니다. 원본은 P1에 남습니다.',
      ],
      [
        16,
        'B 정지',
        'B의 P1 처리를 멈춥니다. A가 M3와 M6를 처리하며 2, 3을 커밋하는 동안 B의 커밋은 1에 머뭅니다.',
      ],
      [
        22,
        'B 재개',
        'B가 자신의 커밋 1에서 M3를 읽습니다. 처리가 끝나면 B는 2를 커밋하고 A는 3을 유지합니다.',
      ],
      [
        26,
        '재할당',
        '세 파티션의 커밋을 함께 봅니다. A가 P0, B가 P2를 한 건씩 처리합니다. P1 담당자가 바뀌어도 A의 3과 B의 2는 유지됩니다.',
      ],
    ],
  },
  io: {
    title: '리눅스에서 파일을 소켓으로 보내는 경로',
    render: transfer,
    duration: 12,
    cuts: [
      [
        0,
        'read()',
        '일반적인 파일 읽기에서는 페이지 캐시의 데이터를 브로커의 사용자 공간 버퍼로 복사합니다.',
      ],
      [3, 'write()', '소켓에 쓸 때 같은 데이터가 커널로 복사됩니다. 사용자 공간 경계를 두 번 지났습니다.'],
      [
        6,
        'sendfile()',
        '같은 데이터를 다시 보냅니다. 이번에는 커널 안에서 파일 데이터를 소켓으로 넘겨 사용자 공간을 거치는 두 번의 복사를 피합니다.',
      ],
      [
        9,
        'TLS',
        'Kafka 4.3에서 TLS를 켜면 사용자 공간에서 암호화합니다. 이 연결에는 앞의 sendfile 경로를 쓰지 않습니다.',
      ],
    ],
  },
  isr: {
    title: '파티션 복제와 발행 성공 조건',
    render: replication,
    duration: 16,
    cuts: [
      [
        0,
        '복제',
        '리더 A에 43번이 추가됩니다. 팔로워 B가 따라잡아도 C가 ISR에 있는 동안은 성공 응답을 기다립니다.',
      ],
      [
        4,
        'C 제외',
        'C가 제한 시간 안에 따라잡지 못해 ISR에서 빠집니다. 남은 A와 B 모두에 43번이 있으므로 발행이 성공합니다.',
      ],
      [8, 'B 장애', 'B도 이탈하면 ISR에 A만 남습니다. 최소 두 대가 필요하므로 새 쓰기 요청은 거부됩니다.'],
      [
        12,
        '복구',
        'C가 누락된 43번을 복제하고 ISR에 다시 들어옵니다. 재시도한 쓰기가 A와 C에 44번으로 기록됩니다.',
      ],
    ],
  },
} as const;

type Film = keyof typeof films;
const clock = (t: number) => '0:' + String(Math.floor(t)).padStart(2, '0');

export default function Motion({ scene }: { scene: Film }) {
  const film = films[scene];
  const canvas = useRef<HTMLCanvasElement>(null);
  const [visible, show] = useState(false);
  const [playing, play] = useState(false);
  const [time, setTime] = useState(0);
  const active = film.cuts.findLastIndex(([start]) => time >= start);

  useEffect(() => {
    const el = canvas.current!;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => play(false);
    if (!motion.matches) play(true);
    motion.addEventListener('change', update);
    const observer = new IntersectionObserver(([entry]) => show(entry.intersectionRatio >= 0.5), {
      threshold: [0, 0.5],
    });
    observer.observe(el);
    return () => {
      observer.disconnect();
      motion.removeEventListener('change', update);
    };
  }, []);

  // Render from the absolute playhead so seeking and resizing reproduce the same frame.
  const cursor = useRef(0);
  const redraw = useRef<() => void>(() => {});
  useEffect(() => {
    const el = canvas.current!;
    const ctx = el.getContext('2d')!;
    let raf = 0;
    let previous = 0;
    function draw() {
      const { clientWidth: width, clientHeight: height } = el;
      if (!width || !height) return;
      const scale = Math.min(window.devicePixelRatio || 1, 3);
      const w = Math.round(width * scale),
        h = Math.round(height * scale);
      if (el.width !== w || el.height !== h) {
        el.width = w;
        el.height = h;
      }
      ctx.setTransform(w / width, 0, 0, h / height, 0, 0);
      ctx.clearRect(0, 0, width, height);
      film.render(ctx, width, cursor.current);
    }
    function tick(now: number) {
      if (previous)
        cursor.current = Math.min(film.duration, cursor.current + Math.min(80, now - previous) / 1000);
      previous = now;
      draw();
      if (cursor.current >= film.duration) {
        play(false);
        setTime(film.duration);
      } else {
        const tenth = Math.floor(cursor.current * 10) / 10;
        setTime(tenth);
        raf = requestAnimationFrame(tick);
      }
    }
    const resize = new ResizeObserver(draw);
    redraw.current = draw;
    resize.observe(el);
    document.fonts.addEventListener('loadingdone', draw);
    draw();
    if (playing && visible) raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      resize.disconnect();
      document.fonts.removeEventListener('loadingdone', draw);
    };
  }, [film, playing, visible]);

  function seek(t: number, resume: boolean) {
    cursor.current = t;
    setTime(Math.floor(t * 10) / 10);
    play(resume);
    redraw.current();
  }
  const ended = time === film.duration;
  const label = playing ? '일시 정지' : ended ? '다시 재생' : '재생';
  return (
    <figure className="k-film" aria-label={film.title} data-film={scene}>
      <canvas ref={canvas} role="img" aria-label={film.title + '. ' + film.cuts[active][2]} />
      <div className="k-transport">
        <button
          type="button"
          aria-label={label}
          title={label}
          onClick={() => seek(ended ? 0 : cursor.current, !playing)}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            {playing ? (
              <path d="M6 4h4v16H6zm8 0h4v16h-4z" />
            ) : ended ? (
              <path d="M5 8a8 8 0 1 1-1 7 M5 3v5h5" stroke="currentColor" strokeWidth="2" fill="none" />
            ) : (
              <path d="M6 3l15 9-15 9Z" />
            )}
          </svg>
        </button>
        <input
          type="range"
          min="0"
          max={film.duration}
          step="0.1"
          value={time}
          aria-label="재생 위치"
          style={{
            background: `linear-gradient(90deg,var(--tone) ${(time / film.duration) * 100}%,var(--viz-edge) 0) center / 100% 4px no-repeat`,
          }}
          onChange={(e) => seek(Number(e.target.value), false)}
        />
        <span>
          {clock(time)} / {clock(film.duration)}
        </span>
      </div>
      <div className="k-chapters" role="group" aria-label="장면 선택">
        {film.cuts.map(([t, name], i) => (
          <button
            key={name}
            type="button"
            aria-pressed={active === i}
            onClick={() => {
              const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
              seek(still ? (film.cuts[i + 1]?.[0] ?? film.duration) - 0.1 : t, !still);
            }}
          >
            {name}
          </button>
        ))}
      </div>
      <figcaption>{film.cuts[active][2]}</figcaption>
    </figure>
  );
}
