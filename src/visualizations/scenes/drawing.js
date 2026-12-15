// The scene model contains SVG geometry and lesson text only. Rendering and motion
// belong to the React view. Colors resolve against the current note's CSS variables.
export const palette = {
  ink: 'var(--ink)',
  muted: 'var(--soft)',
  line: 'var(--wire)',
  paper: 'var(--surface)',
  pale: 'var(--quiet)',
  hot: 'var(--highlight)',
  warm: 'var(--highlight-bg)',
  tone: 'var(--tone)',
  tint: 'var(--tint)',
};
const { ink, muted, line, paper, pale, hot, warm, tone, tint } = palette;
const colors = [
  [paper, line, ink],
  [tint, tone, tone],
  [tone, tone, 'var(--paper)'],
  [warm, hot, hot],
  [pale, pale, muted],
  [ink, ink, paper],
];

export function drawing() {
  const shapes = [];
  let layer = shapes;
  let groups = [];
  function options(items) {
    groups = items;
  }
  function begin(key, origin) {
    const children = [];
    shapes.push({ tag: 'g', props: { 'data-key': key, 'data-origin': origin }, children });
    layer = children;
  }
  function end() {
    layer = shapes;
  }
  function box(x, y, width, height, fill = paper, stroke = line, rx = 7, strokeWidth = 1) {
    layer.push({ tag: 'rect', props: { x, y, width, height, rx, fill, stroke, strokeWidth } });
  }
  function label(x, y, text, fill = ink, fontSize = 14, fontWeight = 650, textAnchor = 'middle') {
    layer.push({
      tag: 'text',
      props: { x, y, dy: '.35em', textAnchor, fill, fontSize, fontWeight },
      text: String(text),
    });
  }
  function dot(cx, cy, r, fill) {
    layer.push({ tag: 'circle', props: { cx, cy, r, fill } });
  }
  function link(x1, y1, x2, y2, stroke = line, strokeWidth = 1.5, arrow = true, dash = '') {
    layer.push({
      tag: 'line',
      props: {
        x1,
        y1,
        x2,
        y2,
        stroke,
        strokeWidth,
        strokeLinecap: 'round',
        strokeDasharray: dash || undefined,
      },
      arrow,
    });
  }
  function cell(x, y, w, h, t, mode = 0, size = 14, id) {
    if (id) begin(id);
    const [bg, edge, fg] = colors[mode];
    box(x, y, w, h, bg, edge, Math.min(h / 4, 7), mode === 1 || mode === 3 ? 1.6 : 1);
    label(x + w / 2, y + h / 2, t, fg, size, 730);
    if (id) end();
  }
  function show(height, caption, legend, steps, note) {
    return { height, caption, legend, steps, note, shapes, groups };
  }
  return { box, label, dot, link, cell, begin, end, options, show };
}
