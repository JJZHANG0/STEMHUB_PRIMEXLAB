import { cp, mkdir, rm, writeFile } from 'node:fs/promises';
import { renderPage, root } from './page.mjs';

const out = new URL('dist/', root);
const page = await renderPage();
await rm(out, { recursive: true, force: true });
await mkdir(out);
await Promise.all([
  writeFile(new URL('index.html', out), page),
  cp(new URL('assets', root), new URL('assets', out), { recursive: true }),
  cp(new URL('src', root), new URL('src', out), {
    recursive: true,
    filter: path => !path.endsWith('/views'),
  }),
  writeFile(new URL('.nojekyll', out), ''),
]);
console.log('Built STEMHUB in dist/');
