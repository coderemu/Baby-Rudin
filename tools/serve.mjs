// serve.mjs: a small web server for this folder, without any packages. Run it with: npm run dev
//   node tools/serve.mjs [folder] [port]     folder: "." (default) or "dist"
import fs from 'node:fs'; import http from 'node:http'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TYPE = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.woff2': 'font/woff2', '.pdf': 'application/pdf', '.txt': 'text/plain; charset=utf-8', '.md': 'text/plain; charset=utf-8' };
export function serve(dir = ROOT, port = 0) {
  const root = path.resolve(dir);
  const server = http.createServer((q, r) => {
    let f = path.normalize(path.join(root, decodeURIComponent(q.url.split('?')[0])));
    if (f !== root && !f.startsWith(root + path.sep)) { r.writeHead(403); return r.end(); }
    // a folder without a slash at the end would break the relative links of its page
    if (fs.existsSync(f) && fs.statSync(f).isDirectory()) { if (!q.url.split('?')[0].endsWith('/')) { r.writeHead(302, { location: q.url.split('?')[0] + '/' }); return r.end(); } f = path.join(f, 'index.html'); }
    fs.readFile(f, (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': TYPE[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' }); r.end(e ? 'Not here' : b); });
  });
  return new Promise((ok, no) => { server.once('error', no); server.listen(port, () => ok(server)); });
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [dir = '.', port = '4173'] = process.argv.slice(2), at = path.resolve(ROOT, dir); let s = null;
  for (let p = +port; !s && p < +port + 20; p++) s = await serve(at, p).catch(e => { if (e.code !== 'EADDRINUSE') throw e; return null; });
  if (!s) throw new Error('No free port found.'); const u = `http://localhost:${s.address().port}/`;
  console.log(at === ROOT ? `The app:           ${u}app/\nThe design system: ${u}design/ui-kit.html\nStop with Ctrl + C.` : `${u}\nStop with Ctrl + C.`);
}
