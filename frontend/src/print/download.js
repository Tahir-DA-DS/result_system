// Standalone HTML result sheets (work offline; open and print or save as PDF): one file, or one separate file per pupil.
import sheetCss from './sheet.css?inline';
import { strToU8, zipSync } from 'fflate';

async function logoDataUrl() {
  const blob = await (await fetch('/logo.jpg')).blob();
  return new Promise(resolve => { const r = new FileReader(); r.onload = () => resolve(r.result); r.readAsDataURL(blob); });
}

function pageHtml(sheets, title, logo) {
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${title.replace(/[<>&]/g, '')}</title>
<link href="https://fonts.googleapis.com/css2?family=Caveat:wght@600&display=swap" rel="stylesheet">
<style>${sheetCss}
:root{--logo:url("${logo}")} body{margin:0;background:#888} .sheet{margin:0 auto 8px} @page{size:A4;margin:0}
@media print{body{background:none}.sheet{margin:0;break-after:page;background:#fff;box-shadow:none}}</style></head>
<body>${sheets.map(s => s.outerHTML).join('')}</body></html>`;
}

function save(blob, filename) {
  const link = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: filename });
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 5000);
}

export function createSheetsZip(items, logo) {
  const files = Object.fromEntries(items.map(item => [
    `${item.name}.html`,
    strToU8(pageHtml([item.sheet], item.title, logo)),
  ]));
  return zipSync(files, { level: 6 });
}

export async function downloadSheets(sheets, title, filename) {
  const html = pageHtml(sheets, title, await logoDataUrl());
  save(new Blob([html], { type: 'text/html' }), (filename || title.replace(/\W+/g, '-')) + '.html');
}

export async function downloadZip(items, title) {
  const archive = createSheetsZip(items, await logoDataUrl());
  const filename = title.replace(/[^A-Za-z0-9._-]+/g, '-').replace(/^-+|-+$/g, '') || 'class-results';
  save(new Blob([archive], { type: 'application/zip' }), `${filename}.zip`);
}
