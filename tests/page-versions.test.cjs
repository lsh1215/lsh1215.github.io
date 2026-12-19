const { test } = require('node:test');
const assert = require('node:assert/strict');
const { mkdtemp, mkdir, writeFile, readFile, rm } = require('node:fs/promises');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const { pathToFileURL } = require('node:url');

test('빌드 결과가 바뀐 페이지만 갱신하고 로고 변경도 반영한다', async (t) => {
  const { pageVersions } = await import('../scripts/page-versions.mjs');
  const root = await mkdtemp(join(tmpdir(), 'layernote-pages-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  const dir = pathToFileURL(root + '/');
  const pages = [{ pathname: '' }, { pathname: '/docker/chroot/' }];
  await mkdir(new URL('docker/chroot/', dir), { recursive: true });

  async function build(note, logo = 'original') {
    const html = '<html data-page-version="dev"><img src="/mark.svg">';
    await writeFile(new URL('mark.svg', dir), logo);
    await writeFile(new URL('index.html', dir), html + 'home');
    await writeFile(new URL('docker/chroot/index.html', dir), html + note);
    await pageVersions.hooks['astro:build:done']({ dir, pages });
    const versions = JSON.parse(await readFile(new URL('versions.json', dir), 'utf8'));
    assert.deepEqual(Object.keys(versions), ['/', '/docker/chroot/']);
    for (const [path, version] of Object.entries(versions)) {
      const content = await readFile(new URL('.' + path + 'index.html', dir), 'utf8');
      assert.match(version, /^[a-f0-9]{16}$/);
      assert.ok(content.includes('data-page-version="' + version + '"'));
      assert.ok(content.includes('/mark.svg?v='));
    }
    return versions;
  }

  const first = await build('one');
  assert.deepEqual(await build('one'), first);
  const edited = await build('two');
  assert.equal(edited['/'], first['/']);
  assert.notEqual(edited['/docker/chroot/'], first['/docker/chroot/']);
  const rebranded = await build('two', 'updated');
  assert.notEqual(rebranded['/'], edited['/']);
  assert.notEqual(rebranded['/docker/chroot/'], edited['/docker/chroot/']);
});
