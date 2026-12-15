export type PodSettings = {
  matches: boolean;
  ready: boolean;
  replaced: boolean;
};

export function serviceState({ matches, ready, replaced }: PodSettings, order: number) {
  const pod = replaced ? 7 : 5;
  const addresses = [{ id: 2, ip: '10.1.0.2', ready: true }];
  if (matches) addresses.push({ id: pod, ip: '10.1.0.' + pod, ready });

  // Alternate example connections so both eligible destinations can be inspected.
  const eligible = addresses.filter((address) => address.ready);
  const target = eligible[order % eligible.length].id;
  return { pod, addresses, target };
}
