const { test } = require('node:test');
const assert = require('node:assert/strict');
const {
  resolvePath,
  overlay,
  bridgeRoute,
  portRoute,
  replicas,
  endpoints,
} = require('../src/visualizations/containers/model.js');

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
test('Service 선택 조건과 준비 상태를 모두 만족해야 연결 후보가 된다', () => {
  for (const label of [0, 1])
    for (const ready of [0, 1])
      assert.deepEqual(endpoints(label, ready), label && ready ? ['A', 'B'] : ['A']);
});

test('루프백은 브리지를 쓰지 않고 db 이름은 공유 네트워크 안에서만 해석된다', () => {
  assert.equal(bridgeRoute(0, 0), 'loopback');
  assert.equal(bridgeRoute(0, 1), 'loopback');
  assert.equal(bridgeRoute(1, 0), 'bridge');
  assert.equal(bridgeRoute(1, 1), 'unresolved');
});
