// Minimal static server for previewing dist/ locally.
// With --watch (npm run dev), it rebuilds dist/ whenever something in decks/, src/ or tailwind.config.js changes,
// so edits to slides.html or notes.md show up on the next refresh.
import http from 'node:http';
import fs from 'node:fs/promises';
import { watch } from 'node:fs';
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const port = Number(process.env.PORT) || 4322;
const types = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif',
  '.svg': 'image/svg+xml', '.webp': 'image/webp',
};

http
  .createServer(async (req, res) => {
    let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    let file = path.join(dist, p);
    if (!file.startsWith(dist)) return res.writeHead(403).end();
    try {
      if ((await fs.stat(file)).isDirectory()) {
        if (!p.endsWith('/')) return res.writeHead(301, { Location: p + '/' }).end();
        file = path.join(file, 'index.html');
      }
      const data = await fs.readFile(file);
      res.writeHead(200, { 'Content-Type': types[path.extname(file).toLowerCase()] || 'application/octet-stream' }).end(data);
    } catch {
      res.writeHead(404).end('Not found');
    }
  })
  .listen(port, () => console.log(`Serving dist/ at http://localhost:${port}`));

if (process.argv.includes('--watch')) {
  let timer = null;
  let building = false;
  let again = false;
  const build = () => {
    if (building) { again = true; return; }
    building = true;
    const child = spawn(process.execPath, [path.join(root, 'scripts', 'build.mjs')], { stdio: 'inherit' });
    child.on('exit', () => {
      building = false;
      if (again) { again = false; build(); }
    });
  };
  const changed = (label) => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      console.log(`↻ ${label} changed, rebuilding…`);
      build();
    }, 150);
  };
  for (const dir of ['decks', 'src']) {
    watch(path.join(root, dir), { recursive: true }, (_, file) => {
      if (file && path.basename(file).startsWith('.')) return;
      changed(`${dir}/${file ?? ''}`);
    });
  }
  // Watch the folder rather than the file: editors often save by replacing the file.
  watch(root, (_, file) => { if (file === 'tailwind.config.js') changed(file); });
  console.log('Watching decks/, src/ and tailwind.config.js for changes. Refresh the browser to see them.');
}
