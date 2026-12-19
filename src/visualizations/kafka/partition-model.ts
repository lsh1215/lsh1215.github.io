// Positive Kafka Java producer hash values for the UTF-8 strings "x", "y", "z".
// Keep the example deterministic without shipping a client library.
const hashes = { x: 2121525046, y: 191545620, z: 1565837342 };
const keys = ['x', 'y', 'x', 'z', 'y', 'x'] as const;
const ends = [0, 0, 0];

export const records = keys.map((key, i) => {
  const partition = hashes[key] % ends.length;
  return { key, id: 'M' + (i + 1), partition, offset: ends[partition]++ };
});
export const logs = ends.map((_, p) => records.filter((r) => r.partition === p));

// Each operation takes a copy of the next record, processes it, then commits.
// The two groups read the same log without modifying it.
export const reads = [
  { group: 0, partition: 1, start: 13.2, commit: 15.1 },
  { group: 1, partition: 1, start: 13.6, commit: 15.5 },
  { group: 0, partition: 1, start: 16.4, commit: 18.2 },
  { group: 0, partition: 1, start: 19, commit: 20.8 },
  { group: 1, partition: 1, start: 22.5, commit: 24.5 },
  { group: 0, partition: 0, start: 27, commit: 28.5 },
  { group: 1, partition: 2, start: 27, commit: 28.5 },
];

export function groupState(t: number, group: number, partition: number) {
  const steps = reads.filter((r) => r.group === group && r.partition === partition);
  const next = steps.filter((r) => r.commit <= t).length;
  const current = steps[next];
  const pending = current && t >= current.start ? current : undefined;
  return { next, pending, last: steps[next - 1], record: logs[partition][next] };
}
