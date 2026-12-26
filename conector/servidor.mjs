/* Roda o mesmo conector em qualquer computador com Node, sem a DigitalOcean: node conector/servidor.mjs */
import http from 'node:http';
import { main } from './packages/portfolio/mcp/index.js';

const s = http.createServer(async (q, r) => {
  try {
    let corpo = ''; for await (const x of q) { corpo += x; if (corpo.length > 40000) { r.writeHead(413).end(); return; } }
    const o = await main({ http: { method: q.method, path: q.url, headers: q.headers, body: corpo } });
    r.writeHead(o.statusCode, o.headers).end(o.body);
  } catch (e) { console.error(e); if (!r.headersSent) r.writeHead(500); r.end(); }
});
s.listen(Number(process.env.PORT ?? 8787), process.env.HOST || '127.0.0.1', () => console.log(`http://127.0.0.1:${s.address().port}/mcp`));
