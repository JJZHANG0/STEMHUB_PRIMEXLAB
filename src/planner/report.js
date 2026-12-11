import { IMAGES } from '../data/catalog.js';
import { $, esc } from '../shared.js';
import { planContent } from './content.js';

const logoUrl = new URL('../../assets/brand/stemhub.png', import.meta.url);
const documentStyle = new URL('./preview.css', import.meta.url);
const printStyle = new URL('./report.css', import.meta.url);

async function fetchAsset(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error('Report asset unavailable');
  return response;
}

async function inlineImage(url) {
  const response = await fetchAsset(url);
  const blob = await response.blob();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

export async function makeReport(plan, profile) {
  const [logo, image, documentCss, reportCss] = await Promise.all([
    inlineImage(logoUrl),
    inlineImage(IMAGES[plan.p.image]),
    fetchAsset(documentStyle).then(response => response.text()),
    fetchAsset(printStyle).then(response => response.text())
  ]);
  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(plan.p.title)} · ${plan.h} 小时教学方案 · STEMHUB</title>
  <style>${documentCss}
${reportCss}</style>
</head>
<body>
  <nav class="report-top"><strong>STEMHUB 工程项目咨询</strong><button onclick="window.print()">打印 / 保存 PDF</button></nav>
  <main class="sheet">
    <header class="report-head"><img src="${logo}" alt=""><div>STEMHUB 融合教育创新中心<br><small>PRIME X LAB</small></div></header>
    <h1>个性化工程项目教学方案</h1>
    <article class="plan-document">${planContent(plan, profile, true, image)}</article>
    <footer>STEMHUB 融合教育创新中心 · 工程项目咨询方案<br>开题前由导师及教研复核项目范围、辅导安排及实验条件。</footer>
  </main>
</body>
</html>`;
}

export async function exportReport(action, plan, profile) {
  // Reserve the new tab while the click still grants user activation.
  const tab = action === 'download' ? null : window.open('', '_blank');
  if (tab) {
    tab.opener = null;
    tab.document.title = '正在准备教学方案';
    tab.document.body.textContent = '正在准备教学方案…';
  }
  $('exportStatus').textContent = '正在准备独立方案…';
  try {
    const html = await makeReport(plan, profile);
    if (tab && !tab.closed) {
      tab.document.open();
      tab.document.write(html);
      tab.document.close();
      if (action === 'print') {
        await Promise.all(Array.from(tab.document.images, img => img.decode()));
        tab.focus();
        tab.print();
      }
      $('exportStatus').textContent = action === 'print' ? '已打开打印对话框，可选择保存为 PDF。' : '已打开独立方案。';
      return;
    }
    const url = URL.createObjectURL(new Blob([html], { type: 'text/html;charset=utf-8' }));
    const anchor = document.createElement('a');
    anchor.download = ['STEMHUB', plan.p.id, profile.student || plan.p.title, plan.h + '小时教学方案'].join('_').replace(/[\\/:*?"<>|]/g, '_') + '.html';
    anchor.href = url;
    document.body.append(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
    $('exportStatus').textContent = action === 'download' ? '已开始下载独立 HTML 方案。' : '预览窗口未打开，已下载 HTML 方案，可打开后打印。';
  } catch {
    if (tab && !tab.closed) tab.close();
    $('exportStatus').textContent = '方案生成失败。请检查页面资源是否加载完成，然后重试。';
  }
}
