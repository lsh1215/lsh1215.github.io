export const ordersPerPod = 100;

export const ordersScenes = [
  {
    label: '평상시',
    rate: 200,
    target: 2,
    explanation: 'P1과 P2가 초당 100건씩 나눠 받습니다. 서버 C는 비어 있습니다.',
  },
  {
    label: '주문 폭주',
    rate: 400,
    target: 2,
    explanation:
      '주문이 두 배로 늘었습니다. Pod가 4개 필요하지만 HPA가 아직 목표를 바꾸기 전이라 P1과 P2에 초당 200건씩 몰립니다.',
  },
  {
    label: '자동 확장',
    rate: 400,
    target: 4,
    explanation:
      'HPA가 Deployment의 목표를 2개에서 4개로 올립니다. P3과 P4가 준비되면 Pod당 주문이 다시 초당 100건으로 줄어듭니다.',
  },
  {
    label: 'A 장애',
    rate: 400,
    target: 4,
    explanation:
      '서버 A의 장애가 감지돼 P1과 P3이 주문 경로에서 빠졌습니다. 목표는 그대로 4개지만 주문을 받을 수 있는 Pod는 P2와 P4뿐입니다.',
  },
  {
    label: '자동 복구',
    rate: 400,
    target: 4,
    explanation:
      '서버 A는 여전히 중단 상태입니다. ReplicaSet이 새로 만든 P5와 P6가 서버 B와 C에서 준비되면서 다시 4개가 주문을 받습니다.',
  },
] as const;

export function getOrdersState(index: number) {
  const scene = ordersScenes[index];
  const expanded = scene.target === 4;
  const down = index >= 3;
  const replaced = index === 4;
  const servers = [
    { name: 'A', down, pods: replaced ? [null, null] : ['P1', expanded ? 'P3' : null] },
    { name: 'B', down: false, pods: ['P2', replaced ? 'P5' : null] },
    { name: 'C', down: false, pods: [expanded ? 'P4' : null, replaced ? 'P6' : null] },
  ];
  const ready = servers.reduce(
    (total, server) => total + (server.down ? 0 : server.pods.filter(Boolean).length),
    0,
  );
  const needed = Math.ceil(scene.rate / ordersPerPod);
  return {
    ...scene,
    servers,
    ready,
    needed,
    perPod: scene.rate / ready,
    deficit: needed - ready,
  };
}
