'use strict';
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
if (fs.existsSync(path.join(root, '.env.local'))) process.loadEnvFile(path.join(root, '.env.local'));
const subscribe = require('../api/subscribe');
const content = require('../api/content');
const localSetup = require('./local-setup').createLocalSetup();
const mime = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.mp4': 'video/mp4', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.ico': 'image/x-icon' };
http.createServer(async (req, res) => {
  const fail = code => { res.statusCode = code; res.end(); };
  try {
    const url = new URL(req.url, 'http://localhost');
    if (url.pathname === '/__setup') return await localSetup(req, res);
    if (url.pathname === '/api/subscribe') return await subscribe(req, res);
    if (url.pathname === '/api/content') return await content(req, res);
    if (['/admin/app.js','/admin/media.json'].includes(url.pathname)) {
      res.setHeader('Content-Type',url.pathname.endsWith('.json')?'application/json':'application/javascript');
      return fs.createReadStream(path.join(root,'public',url.pathname)).on('error',()=>fail(404)).pipe(res);
    }
    if (!['GET', 'HEAD'].includes(req.method)) return fail(405);
    const pathname = decodeURIComponent(url.pathname);
    if (pathname.split('/').some(part => part.startsWith('.') || ['api', 'lib', 'scripts', 'tests', 'node_modules', 'migrations'].includes(part))) return fail(404);
    let file = path.resolve(root, '.' + pathname);
    if (file !== root && !file.startsWith(root + path.sep)) return fail(404);
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
    else if (!path.extname(file) && fs.existsSync(file + '.html')) file += '.html';
    if (!fs.existsSync(file) || !mime[path.extname(file)]) return fail(404);
    file = fs.realpathSync(file);
    if (!file.startsWith(root + path.sep)) return fail(404);
    const stat = fs.statSync(file); if (!stat.isFile()) return fail(404);
    res.setHeader('Content-Type', mime[path.extname(file)]);
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Accept-Ranges', 'bytes');
    let start = 0, end = stat.size - 1;
    if (req.headers.range) {
      const match = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range);
      if (!match || (!match[1] && !match[2])) return fail(416);
      if (match[1]) { start = Number(match[1]); if (match[2]) end = Math.min(end, Number(match[2])); }
      else start = Math.max(0, stat.size - Number(match[2]));
      if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start > end || start >= stat.size) { res.setHeader('Content-Range', `bytes */${stat.size}`); return fail(416); }
      res.statusCode = 206; res.setHeader('Content-Range', `bytes ${start}-${end}/${stat.size}`);
    }
    res.setHeader('Content-Length', Math.max(0, end - start + 1));
    if (req.method === 'HEAD') return res.end();
    const stream = fs.createReadStream(file, { start, end });
    stream.on('error', () => res.destroy()); res.on('close', () => stream.destroy()); stream.pipe(res);
  } catch { if (!res.headersSent) fail(404); else res.destroy(); }
}).listen(Number(process.env.PORT || 8766), '127.0.0.1', () => console.log('Prévia local: http://127.0.0.1:' + (process.env.PORT || 8766)));
