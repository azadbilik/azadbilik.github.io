// Receives JSON batches POSTed from an e-qanun.az tab (POST /acts, /rel: appended to <name>.ndjson here)
// and serves GET /todo: the ids still to crawl (acts minus presidential/Cabinet orders minus those already in rel.ndjson).
import http from 'node:http'; import fs from 'node:fs';
const ORIGINS = new Set(['https://e-qanun.az', 'https://api.e-qanun.az', 'https://www.e-qanun.az']);
http.createServer((q, r) => {
  const o = q.headers.origin, H = { 'Access-Control-Allow-Origin': ORIGINS.has(o) ? o : 'https://e-qanun.az', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Allow-Headers': 'content-type', 'Access-Control-Allow-Private-Network': 'true', 'content-type': 'application/json' };
  if (q.method === 'OPTIONS') { r.writeHead(204, H); return r.end(); }
  const name = new URL(q.url, 'http://x').pathname.replace(/[^a-z0-9_-]/gi, '');
  if (q.method === 'GET' && name === 'todo') {
    const done = new Set(fs.readFileSync('rel.ndjson', 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l).id));
    const seen = new Set(), todo = [];
    for (const l of fs.readFileSync('acts.ndjson', 'utf8').split('\n')) { if (!l) continue; const a = JSON.parse(l);
      if (seen.has(a.id)) continue; seen.add(a.id);
      if (/SƏRƏNCAM/i.test(a.typeName || '') || done.has(a.id)) continue; todo.push(a.id); }
    r.writeHead(200, H); return r.end(JSON.stringify(todo));
  }
  if (q.method !== 'POST' || !['acts', 'rel'].includes(name)) { r.writeHead(404, H); return r.end('{}'); }
  let b = ''; q.on('data', (c) => (b += c)); q.on('end', () => { fs.appendFileSync(name + '.ndjson', b.trim() + '\n'); r.writeHead(200, H); r.end('"ok"'); });
}).listen(8766, '127.0.0.1', () => console.log('listening 8766'));
