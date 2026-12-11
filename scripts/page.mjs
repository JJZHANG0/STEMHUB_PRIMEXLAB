import { readFile } from 'node:fs/promises';

export const root = new URL('../', import.meta.url);

export async function renderPage() {
  let html = await readFile(new URL('index.html', root), 'utf8');
  for (const view of ['planner', 'guide']) {
    const partial = await readFile(new URL('src/views/' + view + '.html', root), 'utf8');
    html = html.replace('<!-- include:' + view + ' -->', () => partial.trim());
  }
  return html;
}
