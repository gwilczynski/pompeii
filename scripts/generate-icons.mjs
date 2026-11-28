// Generuje ikony aplikacji (SVG + PNG) do katalogu public/.
// Wymaga `rsvg-convert` (librsvg), np. `brew install librsvg`.
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const PUBLIC_DIR = fileURLToPath(new URL('../public/', import.meta.url));
const NAVY = '#26365e';
const GOLD = '#d6b062';

function rosary() {
  const cx = 256;
  const cy = 222;
  const r = 116;
  const beads = [];
  for (let i = 0; i < 20; i++) {
    const angle = 90 + i * 18; // 90° = dół okręgu – tam zaczyna się zawieszka
    if (i === 0) continue;
    const rad = (angle * Math.PI) / 180;
    const x = (cx + r * Math.cos(rad)).toFixed(1);
    const y = (cy + r * Math.sin(rad)).toFixed(1);
    const big = i === 10; // większy paciorek na szczycie
    beads.push(`<circle cx="${x}" cy="${y}" r="${big ? 12 : 9}"/>`);
  }
  const bottom = cy + r;
  return `
  <g fill="${GOLD}">
    ${beads.join('\n    ')}
    <circle cx="${cx}" cy="${bottom}" r="11"/>
    <rect x="${cx - 2.5}" y="${bottom + 10}" width="5" height="24" rx="2.5"/>
    <rect x="${cx - 7}" y="${bottom + 34}" width="14" height="70" rx="3"/>
    <rect x="${cx - 26}" y="${bottom + 52}" width="52" height="13" rx="3"/>
  </g>`;
}

function svg({ rounded }) {
  const bg = rounded
    ? `<rect width="512" height="512" rx="112" fill="${NAVY}"/>`
    : `<rect width="512" height="512" fill="${NAVY}"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  ${bg}${rosary()}
</svg>
`;
}

function write(name, content) {
  const path = join(PUBLIC_DIR, name);
  writeFileSync(path, content);
  return path;
}

function png(svgPath, outName, size) {
  execFileSync('rsvg-convert', ['-w', String(size), '-h', String(size), '-o', join(PUBLIC_DIR, outName), svgPath]);
}

const rounded = write('favicon.svg', svg({ rounded: true }));
const fullBleed = write('icon-maskable.svg', svg({ rounded: false }));

png(rounded, 'pwa-192.png', 192);
png(rounded, 'pwa-512.png', 512);
png(fullBleed, 'pwa-maskable-512.png', 512);
png(fullBleed, 'apple-touch-icon.png', 180);

console.log('Ikony wygenerowane w', PUBLIC_DIR);
