/* ═══════════════════════════════════════════════════════════
   킬 스위치 서비스 워커

   예전에 이 주소(lsh1215.github.io)에 있던 블로그가 루트 스코프로
   서비스 워커를 등록했다. 레포를 지우면서 스크립트가 404 가 됐는데,
   명세상 갱신 요청이 실패하면 등록은 그대로 남는다. 그래서 죽지 않는
   유령이 되어 이 출처 전체(/data-structure/ 포함)의 응답을 캐시에서
   가로챘다. 일반 새로고침은 안 듣고 Shift+새로고침만 듣던 이유다.

   이 파일은 그 유령 자리에 200 으로 앉아 갱신을 성공시키고,
   활성화되는 즉시 자기 자신을 해제한 뒤 캐시를 전부 비우고
   열려 있는 탭을 새로 고친다. 한 번 돌면 흔적 없이 사라진다.

   fetch 핸들러는 일부러 두지 않는다. 핸들러가 없는 서비스 워커는
   요청에 전혀 개입하지 않으므로, 활성화 전이라도 완전히 투명하다.
═══════════════════════════════════════════════════════════ */
self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', (event) => {
  event.waitUntil(
    self.registration
      .unregister()
      .then(() => caches.keys())
      .then((keys) => Promise.all(keys.map((key) => caches.delete(key))))
      .then(() => self.clients.matchAll({ type: 'window' }))
      .then((clients) => clients.forEach((client) => client.navigate(client.url)))
      .catch(() => {})
  );
});
