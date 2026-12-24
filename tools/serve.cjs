/* 미리 보기 서버: node tools/serve.cjs [포트]  (tools/outputs.html 에서 만든 결과를 저장하는 기능 포함, 내 컴퓨터 전용) */
const http = require('http'), fs = require('fs'), p = require('path'), root = p.resolve(__dirname, '..');
const T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.csv': 'text/csv; charset=utf-8', '.webp': 'image/webp' };
const port = +process.argv[2] || 5180, origin = 'http://localhost:' + port;
http.createServer((q, r) => {
  if (q.method === 'POST' && q.url === '/__save' && q.headers.origin === origin) {
    let b = ''; q.on('data', d => b += d); q.on('end', () => {
      const d = JSON.parse(b), dir = p.join(root, 'assets/plots'), keep = new Set(Object.keys(d.img));
      fs.mkdirSync(dir, { recursive: true });
      for (const f of fs.readdirSync(dir)) if (/^[a-z0-9]+-\d+\.webp$/.test(f) && !keep.has(f)) fs.unlinkSync(p.join(dir, f));
      for (const k in d.img) if (/^[a-z0-9]+-\d+\.webp$/.test(k)) fs.writeFileSync(p.join(dir, k), Buffer.from(d.img[k], 'base64'));
      fs.writeFileSync(p.join(root, 'assets/data/outputs.js'), '/* 자동 생성: tools/outputs.html */\nwindow.R_OUT = ' + JSON.stringify(d.out, null, 1) + ';\n');
      r.end('saved');
    }); return;
  }
  let f = p.normalize(p.join(root, decodeURIComponent(q.url.split(/[?#]/)[0])));
  if (f !== root && !f.startsWith(root + p.sep)) { r.writeHead(403); return r.end(); }
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = p.join(f, 'index.html');
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end('404'); } r.writeHead(200, { 'content-type': T[p.extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' }); r.end(d); });
}).listen(port, '127.0.0.1', () => console.log(origin));
