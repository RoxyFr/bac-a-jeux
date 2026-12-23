// Réunit source/ dans site/index.html. Les jeux restent à part, dans site/donnees.
//   node outils/assembler.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const RACINE = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const lire = (n, enc = 'utf8') => fs.readFileSync(path.join(RACINE, 'source', n), enc);
export function assembler() {
  const css = lire('style.css').replace(/url\((polices\/[^)]+)\)/g, (_, f) => `url(data:font/woff2;base64,${lire(f, 'base64')})`);
  const page = lire('page.html')
    .replace('<link rel="stylesheet" href="style.css">', () => `<style>\n${css}</style>`)
    .replace(/<script src="([^"]+)"><\/script>/g, (_, f) => `<script>\n${lire(f).replace(/<\/script/gi, '<\\/script')}</script>`);
  fs.mkdirSync(path.join(RACINE, 'site'), { recursive: true });
  fs.writeFileSync(path.join(RACINE, 'site', 'index.html'), page);
  fs.copyFileSync(path.join(RACINE, 'source', 'apercu.jpg'), path.join(RACINE, 'site', 'apercu.jpg'));
}
if (process.argv[1] === fileURLToPath(import.meta.url)) assembler();
