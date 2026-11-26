// Gera js/icons.js apenas com os ícones usados (Lucide, licença ISC).
import { readFileSync, writeFileSync } from 'node:fs';

const names = [
  'arrow-down', 'arrow-down-left', 'arrow-left', 'arrow-right', 'arrow-up', 'arrow-up-right', 'banknote',
  'bell', 'calendar-days', 'check', 'chevron-down', 'chevron-right', 'circle-alert', 'circle-check',
  'circle-help', 'clock', 'copy', 'delete', 'eye', 'eye-off', 'file-text', 'flask-conical', 'house',
  'inbox', 'info', 'landmark', 'layers', 'list', 'loader-circle', 'maximize-2', 'menu', 'monitor',
  'plane', 'plus', 'qr-code', 'receipt-text', 'refresh-cw', 'rotate-ccw', 'search', 'send', 'share-2',
  'shield-check', 'smartphone', 'triangle-alert', 'user-round', 'wallet', 'wifi-off', 'x', 'arrow-up-down'
];

const icons = {};
for (const name of names) {
  const svg = readFileSync(new URL(`../node_modules/lucide-static/icons/${name}.svg`, import.meta.url), 'utf8');
  icons[name] = svg
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<svg[\s\S]*?>/, '')
    .replace('</svg>', '')
    .replace(/\s*\n\s*/g, '')
    .trim();
}

const out = `/* Gerado por scripts/build-icons.mjs — não editar. Ícones: Lucide (ISC). */
window.PP = window.PP || {};
PP.iconPaths = ${JSON.stringify(icons)};
PP.icon = function (name, cls) {
  return '<svg class="icon ' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + (PP.iconPaths[name] || '') + '</svg>';
};
`;
writeFileSync(new URL('../js/icons.js', import.meta.url), out);
console.log(`js/icons.js: ${names.length} ícones`);
