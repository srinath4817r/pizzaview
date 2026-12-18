import fs from 'node:fs/promises';
import path from 'node:path';

const menuTs = await fs.readFile('src/data/menu.ts', 'utf8');
const matches = [...menuTs.matchAll(/(?:image|overlayImage):\s*'([^']+)'/g)].map((m) => m[1]);
const unique = [...new Set(matches)];

let missing = 0;
for (const rel of unique) {
  const full = path.join('public', rel);
  try {
    const stat = await fs.stat(full);
    if (stat.size < 500) {
      console.error(`TOO SMALL: ${full}`);
      missing++;
    }
  } catch {
    console.error(`MISSING: ${full}`);
    missing++;
  }
}

const idMatches = [...menuTs.matchAll(/^\s{4}id:\s*'([^']+)'/gm)].map((m) => m[1]);
console.log(`Checked ${unique.length} unique asset paths. Missing: ${missing}`);
console.log(`Total MENU_ITEMS count (approx): ${idMatches.length}`);
if (missing > 0) process.exit(1);
