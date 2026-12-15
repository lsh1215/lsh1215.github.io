export function batch(i) {
  return Array.from({ length: 12 }, (_, j) => {
    const pos = (j * 5 + i) % 12;
    return {
      service: ['api', 'cdn', 'web'][pos % 3],
      day: '12-' + (10 + Math.floor(pos / 6)),
      ts: 100 + i * 12 + j,
      status: pos % 2 ? 200 : 404,
      latency: 10 + pos * 3,
    };
  });
}

export const points = Array.from({ length: 8 }, (_, i) => ({
  t: i * 15,
  v: [31, 46, 39, 53, 50, 28, 62, 49][i],
  labels: { job: i % 2 ? 'web' : 'api', instance: i % 4 < 2 ? 'a' : 'b', request_id: 'r' + i },
}));

export const seeds = [12, 18, 24, 31, 36];
