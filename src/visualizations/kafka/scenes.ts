import { groupState, logs, records } from './partition-model';
type Pen = CanvasRenderingContext2D;
type Path = (p: number) => [number, number];
const mint = '#00786b',
  orange = '#ae4908',
  blue = '#2155ca',
  red = '#c1294c';
const ink = '#121a33',
  soft = '#4d5b76',
  rule = '#bcc8df',
  base = '#ffffff';
const clamp = (n: number) => Math.min(1, Math.max(0, n));
const mix = (a: number, b: number, p: number) => a + (b - a) * p;
function ease(t: number, start: number, length: number) {
  const p = clamp((t - start) / length);
  return p * p * (3 - 2 * p);
}

function text(
  c: Pen,
  s: string | number,
  x: number,
  y: number,
  color = ink,
  size = 15,
  align: CanvasTextAlign = 'center',
  weight = 600,
) {
  c.font = weight + ' ' + size + 'px "Pretendard Variable", sans-serif';
  c.textAlign = align;
  c.textBaseline = 'middle';
  c.fillStyle = color;
  c.fillText(String(s), x, y);
}

function rect(
  c: Pen,
  x: number,
  y: number,
  w: number,
  h: number,
  fill: string | CanvasGradient,
  stroke = '',
  r = 6,
) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fillStyle = fill;
  c.fill();
  if (stroke) {
    c.strokeStyle = stroke;
    c.lineWidth = 1;
    c.stroke();
  }
}

function orb(c: Pen, x: number, y: number, r: number, color: string) {
  c.fillStyle = color;
  c.beginPath();
  c.arc(x, y, r, 0, 2 * Math.PI);
  c.fill();
}

// A bounded trail follows the same curve as its leading packet, even after a seek.
function track(c: Pen, path: Path, color: string, start = 0, stop = 1, width = 1.5) {
  c.beginPath();
  c.moveTo(...path(start));
  for (let i = 1; i <= 40; i++) c.lineTo(...path(mix(start, stop, i / 40)));
  c.strokeStyle = color;
  c.lineWidth = width;
  c.lineCap = 'round';
  c.stroke();
}

function pulse(c: Pen, path: Path, p: number, color: string, r = 4) {
  if (p <= 0 || p >= 1) return;
  const [x, y] = path(p);
  const a = Math.max(0, p - 0.27);
  const paint = c.createLinearGradient(...path(a), x, y);
  paint.addColorStop(0, color + '00');
  paint.addColorStop(1, color);
  c.beginPath();
  c.moveTo(...path(a));
  for (let i = 1; i <= 14; i++) c.lineTo(...path(mix(a, p, i / 14)));
  c.strokeStyle = paint;
  c.lineWidth = r;
  c.stroke();
  orb(c, x, y, 2.6 * r, color + '22');
  orb(c, x, y, r, color);
  orb(c, x, y, r * 0.55, ink);
}

function ring(c: Pen, x: number, y: number, p: number, color: string) {
  if (p <= 0 || p >= 1) return;
  c.save();
  c.globalAlpha *= 1 - p;
  c.strokeStyle = color;
  c.lineWidth = 2;
  c.beginPath();
  c.arc(x, y, 12 + 24 * p, 0, Math.PI * 2);
  c.stroke();
  c.restore();
}

function block(c: Pen, x: number, y: number, width: number, id: number, color: string, lit = false) {
  const left = x - width / 2;
  const paint = c.createLinearGradient(left, y - 18, left + width, y + 18);
  paint.addColorStop(0, color + (lit ? 'ff' : '42'));
  paint.addColorStop(1, color + (lit ? 'cc' : '10'));
  rect(c, left, y - 15, width, 37, base, color + '60', 5);
  rect(c, left, y - 19, width, 37, base);
  rect(c, left, y - 19, width, 37, paint, color + (lit ? 'ff' : 'b0'), 5);
  text(c, id, x, y, lit ? base : ink, width < 36 ? 14 : 17, 'center', 720);
}

function slot(c: Pen, x: number, y: number, width: number) {
  c.setLineDash([3, 4]);
  rect(c, x - width / 2, y - 19, width, 40, '#ecf0f988', rule, 5);
  c.setLineDash([]);
}

export function playback(c: Pen, w: number, t: number) {
  const small = w < 470;
  const pad = Math.max(13, w * 0.045),
    right = w - pad;
  const step = (w - 2 * pad) / 6.65,
    width = Math.min(68, step * 0.83);
  const pos = (i: number) => pad + step * (i + 0.5);
  const dest = right - (small ? 21 : 38);
  const done = [2.35, 4.65, 6.95].filter((end) => t >= end).length;
  const seek = ease(t, 7.8, 1.1);
  const replay = t >= 9.6;
  const i = replay ? 0 : Math.min(2, done);
  const local = replay ? t - 9.6 : t - i * 2.3;
  const fly = ease(local, 0.36, 1.05);
  const ack = ease(local, 1.68, 0.67);
  rect(c, pad, 173, w - 2 * pad, 1, rule);
  for (const kafka of [false, true]) {
    const color = kafka ? mint : orange;
    const top = kafka ? 174 : 0;
    const y = top + 108;
    const active = (!replay || kafka) && (local < 2.35 || replay);
    const received =
      replay && kafka && fly === 1 ? 40 : active && fly === 1 ? 40 + i : done ? 39 + done : null;
    text(c, kafka ? 'Kafka' : 'RabbitMQ', pad, top + 25, color, small ? 17 : 20, 'left', 740);
    const titleWidth = c.measureText(kafka ? 'Kafka' : 'RabbitMQ').width;
    text(c, kafka ? 'P0' : '일반 큐', pad + titleWidth + 10, top + 25, soft, 13, 'left');
    text(
      c,
      kafka ? '커밋  ' + (40 + done) : '남은 메시지  ' + (5 - done),
      right,
      top + 25,
      ink,
      small ? 13 : 15,
      'right',
    );
    for (let j = 0; j < 5; j++) {
      slot(c, pos(j), y, width);
      const fade = kafka ? 0 : ease(t, 2.35 + j * 2.3, 0.34);
      if (j < 3 && fade === 1) continue;
      const opacity = j < 3 ? 1 - fade : 1;
      c.save();
      c.globalAlpha = opacity;
      block(
        c,
        pos(j),
        y - 12 * (1 - opacity),
        width,
        40 + j,
        color,
        active && j === i && (replay || j >= done),
      );
      c.restore();
    }
    const rx = small ? 38 : 64;
    rect(c, dest - rx / 2, y - 21, rx, 42, base, color + '88', 12);
    text(c, received ?? '–', dest, y, color, 18);
    text(c, '소비자', dest, y + 37, soft, 13);
    if (active) {
      const curve: Path = (p) => [mix(pos(i), dest, p), y - 19 - 38 * Math.sin(p * Math.PI)];
      track(c, curve, color + '38');
      if (fly > 0 && fly < 1) {
        pulse(c, curve, fly, color, 5);
        const [x, py] = curve(fly);
        rect(c, x - 15, py - 11, 30, 22, color, '', 5);
        text(c, i + 40, x, py, base, 13);
      }
      ring(c, dest, y, ease(local, 1.39, 0.55), color);
      if (!replay && ack > 0 && ack < 1) {
        const back: Path = (p) => curve(1 - p);
        pulse(c, back, ack, color, 4);
        const [x, py] = back(ack);
        const badge = kafka ? 'commit' : 'ACK';
        const cx = Math.min(w - 29, Math.max(29, x));
        rect(c, cx - 27, py - 11, 54, 21, base, color + 'aa');
        text(c, badge, cx, py, color, 12);
      }
    }
    if (kafka) {
      const offset =
        [2.35, 4.65, 6.95].reduce((n, end) => n + ease(t, end, 0.4), 0) - 3 * seek + ease(t, 11.05, 0.4);
      const x = pos(offset);
      track(c, (p) => [mix(pos(0), pos(4), p), y + 32], rule);
      track(c, (p) => [mix(pos(0), x, p), y + 32], mint);
      orb(c, x, y + 32, 5, mint);
      const next = t >= 11.45 ? 41 : seek === 1 ? 40 : 40 + done;
      text(c, seek > 0 && seek < 1 ? 'seek' : '다음 ' + next, Math.max(x, 34), y + 51, mint, 13);
    } else if (t >= 7.6) {
      text(c, '40번 재생 불가', pos(1), y + 37, orange, 13);
    }
  }
}

// Keep the message ID and key visible as a record moves between views.
const colors = [orange, '#6737cf', '#185dc5'];
function message(
  c: Pen,
  x: number,
  y: number,
  width: number,
  record: (typeof records)[number],
  solid = false,
) {
  const color = colors[record.partition];
  rect(c, x - width / 2, y - 16, width, 32, base);
  rect(c, x - width / 2, y - 16, width, 32, solid ? color : color + '22', color, 6);
  const size = width < 47 ? 13 : 15;
  const space = Math.min(width * 0.24, 21);
  text(c, record.id, x - space * 0.58, y, solid ? base : ink, size, 'center', 740);
  text(c, record.key, x + space * 1.23, y - 0.5, solid ? base : color, size, 'center', 720);
}

function publishing(c: Pen, w: number, t: number) {
  const pad = Math.max(10, w * 0.04);
  const pitch = (w - 2 * pad) / 6;
  const chip = Math.min(87, pitch - 4);
  const col = (p: number) => pad + (2 * p + 1) * pitch;
  const row = (offset: number) => 244 - 44 * offset;
  const i = Math.min(5, Math.floor(t / 2));
  const current = records[i];
  const phase = t - 2 * i;
  const flight = ease(phase, 0.62, 0.97);
  const fade = 1 - ease(t, 12, 0.45);
  c.save();
  c.globalAlpha = fade;
  text(c, '프로듀서', pad, 23, ink, 16, 'left', 740);
  records.forEach((r, j) => {
    c.globalAlpha = fade * (j < i || (j === i && flight > 0) ? 0.22 : 1);
    message(c, pad + pitch * (j + 0.5), 60, chip, r, j === i);
  });
  c.globalAlpha = fade;
  const color = colors[current.partition];
  const hashLabel = 'hash("' + current.key + '") % 3';
  text(c, hashLabel + '   →   P' + current.partition, w - pad, 23, color, w < 420 ? 15 : 18, 'right', 720);
  text(c, '토픽  events', pad, 323, soft, 13, 'left');
  text(c, '오프셋 ↑', w - pad, 323, soft, 13, 'right');
  const cardWidth = Math.min(98, 2 * pitch - 29);
  for (let p = 0; p < 3; p++) {
    const hot = p === current.partition;
    const x = col(p);
    rect(
      c,
      x - pitch + 4,
      129,
      pitch * 2 - 8,
      170,
      hot ? color + '0f' : '#f6f8fc',
      hot ? color + '99' : rule,
      9,
    );
    text(c, 'P' + p, x, 281, hot ? color : ink, 16);
    for (let n = 0; n < 3; n++) {
      const y = row(n);
      const targetX = x + 8;
      text(c, n, targetX - cardWidth / 2 - 11, y, soft, 13);
      rect(c, targetX - cardWidth / 2, y - 16, cardWidth, 32, '#ffffff', rule);
    }
  }
  c.restore();
  // Spread the selected partition across the next shot, preserving the same records.
  const spread = ease(t, 12.18, 0.65);
  for (const [j, r] of records.entries()) {
    if (j > i || (j === i && !flight)) continue;
    const moving = j === i && flight < 1;
    const x0 = pad + pitch * (j + 0.5);
    const x1 = col(r.partition) + 8;
    const y1 = row(r.offset);
    const focus = r.partition === 1;
    c.save();
    c.globalAlpha = focus ? 1 : fade;
    if (moving) {
      // Slide across the space below the producer before entering the target log.
      const path: Path = (p) => [
        mix(x0, x1, ease(p, 0.12, 0.48)),
        60 + 42 * ease(p, 0, 0.27) + (y1 - 102) * ease(p, 0.58, 0.42),
      ];
      track(c, path, color + '88', Math.max(0, flight - 0.32), flight, 3);
      message(c, ...path(flight), mix(chip, cardWidth, flight), r, true);
    } else {
      const target = lane(w, r.offset);
      message(
        c,
        mix(x1, target.x, spread),
        mix(y1, 168, ease(t, 12.6, 0.52)),
        mix(cardWidth, target.width, spread),
        r,
        j === i && t < 12,
      );
    }
    c.restore();
  }
}

function lane(w: number, offset: number) {
  const left = w < 440 ? 56 : 92;
  const step = (w - left - Math.max(8, w * 0.035)) / 4;
  return { x: left + step * (offset + 0.5), width: Math.min(step - 9, 100) };
}

function consuming(c: Pen, w: number, t: number) {
  const pad = Math.max(10, w * 0.04);
  const small = w < 440;
  const label = small ? 10 : pad;
  const width = lane(w, 0).width;
  const logY = 168;
  const fade = ease(t, 12.7, 0.52) * (1 - ease(t, 25.8, 0.52));
  c.save();
  c.globalAlpha = fade;
  text(c, 'events / P1', pad, 19, colors[1], 16, 'left', 720);
  text(c, '키 x', w - pad, 19, soft, 13, 'right');
  text(c, '오프셋', label, 43, soft, 13, 'left');
  text(c, '로그', label, logY, ink, 15, 'left');
  for (let n = 0; n < 4; n++) {
    const { x } = lane(w, n);
    text(c, n, x, 43, soft, 14);
    if (n === 3) {
      c.setLineDash([3, 4]);
      rect(c, x - width / 2, logY - 16, width, 32, base, rule);
      c.setLineDash([]);
    } else if (t >= 13.12) message(c, x, logY, width, logs[1][n]);
  }
  for (let group = 0; group < 2; group++) {
    const y = group === 0 ? 103 : 233;
    const color = group === 0 ? mint : blue;
    const { next, pending, last, record } = groupState(t, group, 1);
    const progress = pending ? ease(t, pending.start, 1.1) : 0;
    const stopped = group === 1 && t >= 16 && t < 22;
    rect(c, pad, (y + logY) / 2, w - pad * 2, 1, rule);
    text(c, group === 0 ? '그룹 A' : '그룹 B', label, y - 7, color, small ? 13 : 15, 'left', 720);
    text(
      c,
      stopped ? '정지' : pending ? (progress === 1 ? '처리 중' : '읽기') : '커밋',
      label,
      y + 12,
      stopped ? orange : soft,
      12,
      'left',
    );
    for (let n = 0; n < 4; n++) {
      const { x } = lane(w, n);
      rect(c, x - width / 2, y - 16, width, 32, '#ffffff', rule);
      if (n < next) {
        text(c, logs[1][n].id, x, y, color, 15, 'center', 700);
        rect(c, x - width / 2, y - 16, width, 32, color + '12', color + '70');
      }
    }
    const move = last ? ease(t, last.commit, 0.38) : 1;
    const cursor = lane(w, Math.max(0, next - 1 + move)).x;
    const side = group === 0 ? -1 : 1;
    rect(c, cursor - width / 2, y + side * 22 - 1.5, width, 3, color, '', 1);
    text(c, '다음 ' + next, cursor, y + side * 36, color, 13, 'center', 730);
    if (pending) {
      const { x } = lane(w, next);
      const timeLeft = pending.commit - t;
      const path: Path = (p) => [x, mix(logY + side * 17, y, p)];
      if (progress < 1) track(c, path, color + '88', 0, progress, 3);
      const [cx, cy] = path(progress);
      const scale = ease(progress, 0, 0.5);
      rect(c, cx - width / 2, cy - 16 * scale, width, 32 * scale, color);
      if (scale > 0.6) text(c, record.id, cx, cy, base, 15, 'center', 750);
      if (progress === 1) rect(c, x - width / 2, y + 12, width * clamp(timeLeft / 0.8), 3, base, '', 1);
    }
  }
  const a = groupState(t, 0, 1).next,
    b = groupState(t, 1, 1).next;
  text(c, 'P1 커밋', pad, 321, soft, 14, 'left');
  text(c, 'A   ' + a, w * 0.47, 321, mint, 17);
  text(c, 'B   ' + b, w * 0.78, 321, blue, 17);
  c.restore();
}

function assignments(c: Pen, w: number, t: number) {
  const pad = Math.max(10, w * 0.04);
  const step = (w - 2 * pad) / 3;
  const mid = (p: number) => pad + step * (p + 0.5);
  const small = w < 440;
  const stage = t < 30 ? 0 : t < 31.4 ? 1 : t < 32.8 ? 2 : t < 34.6 ? 3 : 4;
  const owners = [
    [1, 1, 1],
    [1, 1, 2],
    [1, 2, 3],
    [1, 2, 3],
    [1, 4, 3],
  ];
  const starts = [26, 30, 31.4, 32.8, 34.6];
  const shift = ease(t, starts[stage], 0.58);
  c.save();
  c.globalAlpha = ease(t, 26.32, 0.6);
  text(c, 'events', pad, 21, ink, 16, 'left');
  text(c, '그룹별 커밋 오프셋', w - pad, 21, soft, 14, 'right');
  for (let p = 0; p < 3; p++) {
    const x = mid(p);
    text(c, 'P' + p, x, 55, colors[p], 17);
    for (const [g, y] of [125, 235].entries()) {
      const color = g === 0 ? mint : blue;
      const { next, pending, last, record } = groupState(t, g, p);
      const width = step - 9;
      rect(c, x - width / 2, y - 41, width, 82, base, color + '5a', 8);
      const owner = g === 0 ? owners[stage][p] : p === 2 ? 2 : 1;
      const changed = g === 0 && stage > 0 && owner !== owners[stage - 1][p];
      const name = (g === 0 ? 'A' : 'B') + owner;
      if (changed && shift < 1) {
        c.save();
        c.globalAlpha *= 1 - shift;
        text(c, 'A' + owners[stage - 1][p], x - 28 * shift, y - 23, red, 15);
        c.restore();
      }
      c.save();
      if (changed) c.globalAlpha *= shift;
      text(c, name, x + (changed ? 28 * (1 - shift) : 0), y - 23, color, 16, 'center', 720);
      c.restore();
      if (!pending) text(c, '다음 ' + next, x, y + 13, ink, small ? 16 : 20, 'center', 700);
      if (last && last.commit >= 27) ring(c, x, y + 13, ease(t, last.commit, 0.48), color);
      if (pending) {
        const progress = ease(t, pending.start, 1);
        message(c, x, y + 13, mix(48, Math.min(74, width - 8), progress), record, true);
      }
    }
  }
  const status = [
    '그룹 A  1대   ·   그룹 B  2대',
    'A2 합류   ·   P2 인계',
    'A3 합류   ·   파티션별 한 대',
    'A4 대기   ·   빈 파티션 없음',
    'A2 중단   →   A4가 P1 인계',
  ];
  text(c, status[stage], w / 2, 314, stage === 3 ? orange : ink, small ? 14 : 16);
  c.restore();
}

export function distribution(c: Pen, w: number, t: number) {
  if (t < 13.12) publishing(c, w, t);
  if (t >= 12.7 && t < 26.32) consuming(c, w, t);
  if (t >= 26.32) assignments(c, w, t);
}

function buffer(
  c: Pen,
  x: number,
  y: number,
  width: number,
  color: string,
  amount: number,
  locked = false,
) {
  const unit = (width - 12) / 6;
  rect(c, x - width / 2, y - 20, width, 40, base, color + '8a', 8);
  for (let i = 0; i < 6; i++) {
    const sx = x - width / 2 + 6 + unit * i;
    rect(c, sx + 1, y - 13, unit - 2, 26, rule, '', 2);
    const fill = clamp(amount * 6 - i);
    if (fill) rect(c, sx + 1, y - 13, (unit - 2) * fill, 26, color, '', 2);
    if (locked && fill) {
      for (let j = 0; j < 4; j++) if ((i + j) % 3) rect(c, sx + 2, y - 9 + j * 5, unit - 4, 2, base, '', 0);
    }
  }
}

export function transfer(c: Pen, w: number, t: number) {
  const pad = Math.max(14, w * 0.05),
    bw = Math.min(w * 0.26, 136);
  const mid = w / 2,
    left = pad + bw / 2,
    right = w - left;
  const fast = t >= 6 && t < 9,
    tls = t >= 9;
  const color = fast ? mint : tls ? blue : orange;
  const read = tls ? ease(t, 9.1, 1) : ease(t, 0.4, 1.9);
  const write = tls ? ease(t, 10.65, 1) : ease(t, 3.25, 1.9);
  const direct = ease(t, 6.3, 1.95);
  const top = 89,
    bottom = 256;
  rect(c, 0, 172, w, 176, '#5053dd09', '', 0);
  text(c, '사용자 공간', pad, 25, soft, 14, 'left');
  text(c, '커널 공간', mid, 194, soft, 14);
  c.setLineDash([4, 5]);
  track(c, (p) => [w * p, 172], '#9aaaca', 0, 1, 1);
  c.setLineDash([]);
  text(
    c,
    fast ? '사용자 공간 복사 0회' : tls ? 'TLS' : t < 3 ? 'read()' : 'write()',
    w - pad,
    25,
    color,
    15,
    'right',
  );
  const up: Path = (p) => [mix(left, mid - bw * 0.34, p * p), mix(bottom - 20, top + 20, p)];
  const down: Path = (p) => [mix(mid + bw * 0.34, right, 1 - (1 - p) ** 2), mix(top + 20, bottom - 20, p)];
  const across: Path = (p) => [mix(left + bw / 2, right - bw / 2, p), bottom];
  for (const [path, pos, enabled] of [
    [up, read, !fast],
    [down, write, !fast],
    [across, direct, fast],
  ] as const) {
    track(c, path, enabled ? color + '66' : rule, 0, 1, enabled ? 3 : 1);
    if (!enabled) continue;
    track(c, path, color, 0, pos, 2);
    for (let i = 0; i < 6; i++) {
      const p = pos * 1.6 - i * 0.12;
      if (p <= 0 || p >= 1) continue;
      const [x, y] = path(p);
      if (i === 0) pulse(c, path, p, color, 5);
      rect(c, x - 4, y - 6, 8, 12, color, '', 2);
      if (tls && path === down) rect(c, x - 3, y - 1, 6, 2, base, '', 0);
    }
  }
  buffer(c, left, bottom, bw, ink, 1);
  buffer(c, right, bottom, bw, color, clamp(((fast ? direct : write) - 0.6) * 2.5), tls);
  buffer(c, mid, top, bw, fast ? soft : color, fast ? 0 : clamp((read - 0.6) * 2.5), tls && t >= 10.37);
  text(
    c,
    fast ? '버퍼 우회' : tls ? '브로커 · 암호화' : '브로커 버퍼',
    mid,
    top - 37,
    fast ? soft : ink,
    15,
  );
  text(c, '페이지 캐시', left, bottom + 40, ink, 15);
  text(c, '소켓', right, bottom + 40, ink, 15);
  if (fast) text(c, 'sendfile()', mid, bottom - 24, mint, 15);
  if (!fast) {
    for (const [x, number, p] of [
      [up(0.504)[0], 1, read],
      [down(0.496)[0], 2, write],
    ]) {
      if (p <= 0.81) continue;
      ring(c, x, 172, clamp((p - 0.81) * 6), color);
      orb(c, x, 172, 12, color);
      text(c, number, x, 172, base, 14);
    }
  }
}

export function replication(c: Pen, w: number, t: number) {
  const pad = Math.max(14, w * 0.044),
    small = w < 470;
  const x0 = pad + (small ? 48 : 88);
  const step = (w - x0 - pad - 10) / 5;
  const width = Math.min(72, step * 0.8);
  const x = (j: number) => x0 + (j + 0.5) * step;
  const y = (i: number) => 93 + i * 82;
  const isr = t < 4 ? 'A B C' : t < 8 ? 'A B' : t < 13.5 ? 'A' : 'A C';
  const status =
    t < 4
      ? '복제 대기'
      : t < 8
        ? '43 발행 성공'
        : t < 12
          ? '쓰기 거부'
          : t < 13.5
            ? 'C 동기화 중'
            : t < 15.4
              ? '쓰기 재시도'
              : '44 발행 성공';
  const stateColor = t >= 8 && t < 12 ? red : status.endsWith('성공') ? mint : orange;
  text(c, 'ISR   ' + isr, pad, 26, ink, 17, 'left', 730);
  text(c, status, w - pad, 26, stateColor, 16, 'right');
  rect(c, pad, 48, w - 2 * pad, 1, rule);
  for (let i = 0; i < 3; i++) {
    const member = isr.includes('ABC'[i]);
    const offline = i === 1 && t >= 8;
    const lag = i === 2 && t < 13.5;
    const color = offline ? red : lag && t > 1 ? orange : mint;
    text(c, 'ABC'[i], pad, y(i) - 10, color, 19, 'left', 720);
    text(
      c,
      i === 0 ? '리더' : offline ? '중단' : lag && t >= 4 ? '제외' : lag && t >= 1 ? '지연' : '팔로워',
      pad,
      y(i) + 13,
      soft,
      13,
      'left',
    );
    c.save();
    if (!member) c.globalAlpha = 0.38;
    for (let j = 0; j < 5; j++) {
      slot(c, x(j), y(i), width);
      const ready =
        j < 3 ||
        (j === 3 && t >= [1, 2.75, 13.18][i]) ||
        (j === 4 && ((i === 0 && t >= 14.25) || (i === 2 && t >= 15.4)));
      if (ready)
        block(
          c,
          x(j),
          y(i),
          width,
          40 + j,
          j < 3 ? blue : mint,
          j >= 3 && member && j === (t < 14 ? 3 : 4),
        );
    }
    c.restore();
    if (offline) text(c, '×', x(4), y(i), red, 25);
  }
  const move = (col: number, from: number, to: number, start: number, end: number, blocked = false) => {
    if (t < start || t > end + 0.55) return;
    const p = ease(t, start, end - start);
    if (p < 1) {
      const px = x(col),
        py = mix(from, to, p);
      c.save();
      c.globalAlpha = blocked ? 1 - ease(p, 0.7, 0.3) : 1;
      block(c, px, py, width, col + 40, blocked ? red : mint, true);
      c.restore();
    }
    ring(c, x(col), to, ease(t, end, 0.55), blocked ? red : mint);
  };
  move(3, 55, y(0), 0, 1);
  move(3, y(0), y(1), 1.25, 2.75);
  move(4, 54, y(0), 8.25, 9.25, true);
  // After B drops out, both fetches go directly from A to C.
  function catchUp(col: number, start: number, end: number) {
    if (t < start || t > end + 0.55) return;
    const route: Path = (p) => [
      mix(x(col), w - pad, Math.sin(Math.PI * p) ** 0.36),
      mix(y(0) + 21, y(2) - 19, p),
    ];
    const p = ease(t, start, end - start);
    if (p < 1) {
      track(c, route, mint + '55');
      pulse(c, route, p, mint, 5);
    }
    ring(c, x(col), y(2), ease(t, end, 0.55), mint);
  }
  catchUp(3, 12, 13.18);
  move(4, 54, y(0), 13.55, 14.25);
  catchUp(4, 14.32, 15.4);
  if (t >= 9.25 && t < 12) text(c, '×', x(4), y(0), red, 25);
  text(c, 'acks=all   ·   min.insync.replicas=2', w / 2, 320, soft, 14);
}
