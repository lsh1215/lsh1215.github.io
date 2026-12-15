const { test } = require('node:test');
const assert = require('node:assert/strict');
const {
  resolvePath,
  overlay,
  bridgeRoute,
  portRoute,
  replicas,
} = require('../src/visualizations/containers/model.js');
const { getOrdersState } = require('../src/visualizations/kubernetes/orders-model.ts');
const { serviceState } = require('../src/visualizations/kubernetes/service-model.ts');

test('chroot는 절대 경로와 ELF 로더 조회에 모두 영향을 준다', () => {
  assert.equal(resolvePath(0, 0, 0).path, '/etc/banner');
  assert.equal(resolvePath(1, 0, 0).path, '/srv/box/etc/banner');
  assert.equal(resolvePath(1, 0, 0).result, 'BOX');
  assert.equal(resolvePath(1, 1, 0).result, 'ENOENT');
  assert.equal(resolvePath(1, 1, 1).result, '실행 성공');
});
test('copy-up 직후에는 값이 같고 삭제 표시는 재생성 전까지만 남는다', () => {
  assert.deepEqual(
    [0, 1, 2, 3, 4].map((s) => overlay(s).visible),
    ['blue', 'blue', 'green', '파일 없음', 'blue'],
  );
  assert.equal(overlay(1).upper, 'blue');
  assert.equal(overlay(3).whiteout, true);
  assert.deepEqual(overlay(0), overlay(4));
});
test('호스트의 공개된 포트와 일치한 경우에만 요청을 전달한다', () => {
  for (const published of [0, 1])
    for (const port of [0, 1]) {
      assert.equal(
        portRoute(0, port, published).translated,
        published && port === 0 ? '172.20.0.3:80' : null,
      );
      assert.equal(portRoute(1, port, published).translated, '192.0.2.10');
    }
});
test('Pod 삭제, 복제본 생성, 준비 완료는 별도 사건이다', () => {
  for (const desired of [2, 3]) {
    assert.equal(replicas(desired, 1).missing, desired - 1);
    assert.deepEqual(replicas(desired, 2), { actual: desired, ready: 1, missing: 0 });
    assert.equal(replicas(desired, 3).ready, desired);
  }
});
test('주문 폭주와 노드 장애는 같은 부하에서도 복제본 목표가 다르다', () => {
  const scenes = [0, 1, 2, 3, 4].map(getOrdersState);
  assert.deepEqual(
    scenes.map((s) => [s.needed, s.target, s.ready, s.deficit]),
    [
      [2, 2, 2, 0],
      [4, 2, 2, 2],
      [4, 4, 4, 0],
      [4, 4, 2, 2],
      [4, 4, 4, 0],
    ],
  );
  for (const s of scenes) {
    assert.equal(s.perPod * s.ready, s.rate);
    assert.equal(
      s.servers.every((server) => server.pods.length === 2),
      true,
    );
  }
});
test('복구해도 A는 꺼져 있고 B와 C에 새 Pod가 생긴다', () => {
  const ids = (i) =>
    getOrdersState(i)
      .servers.filter((s) => !s.down)
      .flatMap((s) => s.pods)
      .filter(Boolean);
  assert.deepEqual(ids(2), ['P1', 'P3', 'P2', 'P4']);
  assert.deepEqual(ids(3), ['P2', 'P4']);
  assert.deepEqual(ids(4), ['P2', 'P5', 'P4', 'P6']);
  assert.equal(getOrdersState(4).servers[0].down, true);
  assert.deepEqual(ids(0), ['P1', 'P2']);
});
test('라벨이 일치해야 주소를 기록하고 준비된 Pod만 주문을 받는다', () => {
  for (const replaced of [false, true]) {
    for (const ready of [false, true]) {
      for (const matches of [false, true]) {
        const settings = { replaced, ready, matches };
        const { addresses, pod, target } = serviceState(settings, 1);
        assert.equal(pod, replaced ? 7 : 5);
        assert.equal(addresses.length, matches ? 2 : 1);
        if (matches) assert.deepEqual(addresses[1], { id: pod, ip: '10.1.0.' + pod, ready });
        assert.equal(target, ready && matches ? pod : 2);
        assert.equal(serviceState(settings, 2).target, 2);
      }
    }
  }
});

test('루프백은 브리지를 쓰지 않고 db 이름은 공유 네트워크 안에서만 해석된다', () => {
  assert.equal(bridgeRoute(0, 0), 'loopback');
  assert.equal(bridgeRoute(0, 1), 'loopback');
  assert.equal(bridgeRoute(1, 0), 'bridge');
  assert.equal(bridgeRoute(1, 1), 'unresolved');
});
