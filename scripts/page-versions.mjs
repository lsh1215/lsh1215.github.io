import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';

const fingerprint = (content) => createHash('sha256').update(content).digest('hex').slice(0, 16);

export const pageVersions = {
  name: 'layernote-page-versions',
  hooks: {
    'astro:build:done': async ({ dir, pages }) => {
      const versions = {};
      const logo = fingerprint(await readFile(new URL('mark.svg', dir)));
      for (const pathname of pages.map((page) => page.pathname).sort()) {
        const path = ('/' + pathname + '/').replace(/\/+/g, '/');
        const file = new URL('.' + path + 'index.html', dir);
        // The final HTML includes Astro's fingerprinted JS and CSS references.
        const html = (await readFile(file, 'utf8')).replaceAll('"/mark.svg"', `"/mark.svg?v=${logo}"`);
        const marker = 'data-page-version="dev"';
        if (!html.includes(marker)) throw new Error(`Missing version marker in ${path}`);
        versions[path] = fingerprint(html);
        await writeFile(file, html.replace(marker, `data-page-version="${versions[path]}"`));
      }
      await writeFile(new URL('versions.json', dir), JSON.stringify(versions, null, 2) + '\n');
    },
  },
};
