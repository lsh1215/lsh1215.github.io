// Fixed outputs of three example hashes, shared by inserts and probes.
export const positions = {
  A: [1, 5, 9],
  B: [3, 5, 10],
  C: [1, 7, 10],
  D: [3, 5, 9],
};
export type Product = keyof typeof positions;
export const width = 12;

export function write(bits: number[], id: Product, value = 1) {
  return bits.map((bit, index) => (positions[id].includes(index) ? value : bit));
}

export function probe(bits: number[], id: Product) {
  const values = positions[id].map((index) => bits[index]);
  return { values, maybe: values.every(Boolean) };
}

export const empty = Array<number>(width).fill(0);
export const first = write(empty, 'A');
export const both = write(first, 'B');
// Deliberately break the filter to demonstrate why individual deletion is unsafe.
export const broken = write(both, 'A', 0);

export function estimate(missingPercent: number, errorPercent: number) {
  const missing = (100_000 * missingPercent) / 100;
  const falsePositives = (missing * errorPercent) / 100;
  const bitsPerId = -Math.log(errorPercent / 100) / Math.LN2 ** 2;
  return {
    falsePositives,
    reads: 100_000 - missing + falsePositives,
    saved: missing - falsePositives,
    megabytes: (10_000_000 * bitsPerId) / 8 / 1_000_000,
  };
}
