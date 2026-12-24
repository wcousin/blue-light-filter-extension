// node render.mjs <outdir> <fps> <t0> <t1|end>   (PLAYWRIGHT_DIR = a project with playwright installed)
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { resolve, extname } from 'node:path';
const { chromium } = createRequire((process.env.PLAYWRIGHT_DIR || process.cwd()) + '/x.js')('playwright');
const root = resolve(import.meta.dirname, '../../..');
const [out, fps, t0, t1] = process.argv.slice(2);
const MIME = { '.html': 'text/html', '.json': 'application/json', '.png': 'image/png', '.css': 'text/css' };
const srv = createServer(async (q, r) => {
  const p = resolve(root, '.' + new URL(q.url, 'http://x').pathname);
  if (!p.startsWith(root + '/') || !MIME[extname(p)]) { r.writeHead(404); return r.end(); } // popup.js is skipped on purpose
  try { const b = await readFile(p); r.writeHead(200, { 'content-type': MIME[extname(p)] }); r.end(b); } catch { r.writeHead(404); r.end(); }
});
await new Promise(r => srv.listen(0, '127.0.0.1', r));
const b = await chromium.launch({ channel: 'chrome' });
const pg = await b.newPage({ viewport: { width: 1920, height: 1080 }, colorScheme: 'light', locale: 'en-US' });
pg.on('pageerror', e => { console.error('pageerror', e.message); process.exit(1); });
await pg.goto(`http://127.0.0.1:${srv.address().port}/store/video/src/anim.html`);
await pg.waitForFunction(() => window.isReady);
const T = await pg.evaluate(() => window.T); console.log(JSON.stringify(T));
mkdirSync(out, { recursive: true });
const end = Math.round((t1 === 'end' ? T.END : +t1) * fps);
for (let i = Math.round(t0 * fps); i < end; i++) {
  await pg.evaluate(t => window.seek(t), i / fps);
  await pg.screenshot({ path: `${out}/f${String(i).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 95 });
}
await b.close(); srv.close();
