// Keep installers and their updater assets. Remove intermediate build output.
import { existsSync, readdirSync, rmSync, statSync } from 'node:fs';
import path from 'node:path';

const dir = 'release';
const KEEP = new Set(['.dmg', '.exe', '.appimage', '.deb', '.rpm', '.snap', '.zip', '.msi', '.blockmap']);

if (!existsSync(dir)) {
  console.log('[clean:release] nothing to clean (no release/ dir)');
  process.exit(0);
}

let removed = 0;
const kept = [];
for (const name of readdirSync(dir)) {
  const full = path.join(dir, name);
  const isDir = statSync(full).isDirectory();
  const ext = path.extname(name).toLowerCase();

  const updateManifest = /^latest(?:-[\w-]+)?\.yml$/.test(name);
  if (isDir || (!KEEP.has(ext) && !updateManifest)) {
    rmSync(full, { recursive: true, force: true });
    removed++;
  } else {
    kept.push(name);
  }
}

console.log(`[clean:release] removed ${removed} intermediate item(s).`);
console.log('[clean:release] release assets:');
for (const f of kept) console.log('  •', f);
