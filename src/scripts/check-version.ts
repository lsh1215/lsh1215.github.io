const current = document.documentElement.dataset.pageVersion;

if (current && current !== 'dev') {
  // Only retire the former blog's root worker. Other projects share this origin.
  if (location.hostname === 'lsh1215.github.io' && navigator.serviceWorker?.controller) {
    navigator.serviceWorker
      .getRegistration('/')
      .then((worker) => worker?.unregister())
      .catch(() => {});
  }

  const path = location.pathname.replace(/index\.html$/, '');
  let checking = false;

  async function checkVersion() {
    if (checking || document.hidden) return;
    checking = true;
    try {
      const manifest = await fetch('/versions.json', {
        cache: 'no-store',
        headers: { 'Cache-Control': 'no-cache' },
      });
      if (!manifest.ok) return;
      const latest = (await manifest.json())[path];
      if (typeof latest !== 'string' || !/^[a-f0-9]{16}$/.test(latest) || latest === current) return;

      // A CDN may publish the manifest and HTML at different times. Only refresh
      // after the new document is available and has replaced the HTTP cache entry.
      const url = location.href;
      const page = await fetch(url, { cache: 'reload' });
      if (!page.ok || !(await page.text()).includes(`data-page-version="${latest}"`)) return;
      if (document.hidden || location.href !== url || history.state?.layerNoteReload === latest) return;
      history.replaceState({ ...history.state, layerNoteReload: latest }, '');
      location.reload();
    } catch {
      // Offline or mid-deployment: keep the current document and retry later.
    } finally {
      checking = false;
    }
  }

  window.addEventListener('pageshow', checkVersion);
  document.addEventListener('visibilitychange', checkVersion);
  window.addEventListener('online', checkVersion);
  window.setInterval(checkVersion, 60_000);
}
