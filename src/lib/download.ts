/** Baixa um texto como arquivo. O BOM faz o Excel abrir o CSV com acentos corretos. */
export function downloadText(filename: string, content: string, type = 'text/csv') {
  const url = URL.createObjectURL(new Blob(['﻿' + content], { type }));
  const a = Object.assign(document.createElement('a'), { href: url, download: filename });
  a.click();
  setTimeout(() => URL.revokeObjectURL(url));
}
