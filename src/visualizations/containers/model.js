export function resolvePath(root, file, loader) {
  const prefix = root ? '/srv/box' : '';
  const path = prefix + (file ? '/bin/web' : '/etc/banner');
  const missing = Boolean(root && file && !loader);
  return { path, missing, result: missing ? 'ENOENT' : file ? '실행 성공' : root ? 'BOX' : 'HOST' };
}
export function overlay(phase) {
  const whiteout = phase === 3;
  const upper = ['비어 있음', 'blue', 'green', 'whiteout', '비어 있음'][phase];
  return { upper, whiteout, visible: whiteout ? '파일 없음' : phase === 2 ? 'green' : 'blue' };
}
export function bridgeRoute(address, different) {
  if (!address) return 'loopback';
  return different ? 'unresolved' : 'bridge';
}
export function portRoute(mode, port, published) {
  if (mode === 1) return { to: '외부 서버', ok: true, translated: '192.0.2.10' };
  const ok = Boolean(published && port === 0);
  return { to: ok ? 'web:80' : '연결 실패', ok, translated: ok ? '172.20.0.3:80' : null };
}
export function replicas(desired, phase) {
  const existing = phase === 0 ? 2 : 1;
  const created = phase >= 2 ? desired - existing : 0;
  return {
    actual: existing + created,
    ready: existing + (phase === 3 ? created : 0),
    missing: desired - existing - created,
  };
}
export function endpoints(label, ready) {
  return ['A', 'B'].filter((_, i) => (i === 0 || label) && (i === 0 || ready));
}
