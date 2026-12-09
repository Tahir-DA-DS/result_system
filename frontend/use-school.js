// Copies the chosen school's logo, icons and manifest into public/. Runs before `npm run dev` and `npm run build`.
// Choose the school with VITE_SCHOOL (Vercel setting, or a .env file); default bright-hills.
import { cpSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
let id = process.env.VITE_SCHOOL;
if (!id && existsSync(resolve(root, '.env'))) id = (readFileSync(resolve(root, '.env'), 'utf8').match(/^VITE_SCHOOL=(.+)$/m) || [])[1]?.trim();
id = id || 'bright-hills';

const schools = resolve(root, 'schools');
const schoolFolder = resolve(schools, id);
const from = existsSync(schoolFolder) ? schoolFolder : id === 'bright-hills' ? schools : schoolFolder;
if (!existsSync(from)) { console.error(`No folder frontend/schools/${id}. Create it with logo.jpg, icon-192.png, icon-512.png, manifest.webmanifest, brand.json.`); process.exit(1); }
const publicDir = resolve(root, 'public');
mkdirSync(publicDir, { recursive: true });
for (const f of ['logo.jpg', 'icon-192.png', 'icon-512.png', 'manifest.webmanifest', 'brand.json']) {
  if (!existsSync(resolve(from, f))) { console.error(`Missing frontend/schools/${id}/${f}`); process.exit(1); }
  cpSync(resolve(from, f), resolve(publicDir, f));
}
console.log(`School assets: ${id}`);
