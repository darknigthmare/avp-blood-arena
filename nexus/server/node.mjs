// Serveur du classé, prêt à lancer : node nexus/server/node.mjs [port] [fichier de sauvegarde]
// Sert aussi le jeu, pour jouer sur un réseau local sans rien installer d'autre que Node 20 ou plus.
import { createServer } from 'node:http'; import { readFile, writeFile, rename } from 'node:fs/promises'; import { readFileSync } from 'node:fs'; import { fileURLToPath } from 'node:url'; import { join, normalize, extname, sep } from 'node:path';
import { ranked, memory } from './ranked.js';
const ROOT = fileURLToPath(new URL('..', import.meta.url)), TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' };
/** Limite par adresse : `max` demandes par minute, dont `join` créations de compte par heure. Les adresses ne sont ni gardées ni écrites. */
export function limiter(max = 240, join = 5) { const seen = new Map(); setInterval(() => { const T = Date.now(); for (const [k, x] of seen) if (T - x.h > 36e5) seen.delete(k); }, 6e5).unref(); return (ip, op) => { const T = Date.now(), x = seen.get(ip) || { t: T, n: 0, h: T, j: 0 }; if (T - x.t > 6e4) { x.t = T; x.n = 0; } if (T - x.h > 36e5) { x.h = T; x.j = 0; } seen.set(ip, x); return ++x.n <= max && (op !== 'join' || ++x.j <= join); }; }
export function serve({ port = 0, file = null, max, join: joins, ...o } = {}) {
  let init = {}; if (file) try { init = JSON.parse(readFileSync(file, 'utf8')); } catch (e) { if (e.code !== 'ENOENT') throw e; }
  const store = memory(init), handle = ranked({ store, ...o }), allow = limiter(max, joins); let dirty = false, busy = false; const set = store.set, del = store.del; store.set = async (...a) => { const r = await set(...a); dirty ||= r; return r; }; store.del = async k => { dirty = true; return del(k); };
  const flush = async () => { if (!file || !dirty || busy) return; busy = true; dirty = false; try { await writeFile(file + '.tmp', JSON.stringify(Object.fromEntries(store.t))); await rename(file + '.tmp', file); } finally { busy = false; } }; const timer = setInterval(() => flush().catch(console.error), 2000); timer.unref();
  const srv = createServer(async (q, r) => {
    const send = (code, body, type = 'application/json') => { r.writeHead(code, { 'content-type': type, 'access-control-allow-origin': '*', 'access-control-allow-headers': 'content-type,apikey,authorization', 'x-content-type-options': 'nosniff' }); r.end(body); };
    if (q.method === 'OPTIONS') return send(204, '');
    if (q.method === 'POST') { let t = ''; for await (const c of q) { t += c; if (t.length > 4096) return send(413, '{"error":"Demande trop longue."}'); } let b; try { b = JSON.parse(t); } catch { return send(400, '{"error":"Demande illisible."}'); } if (!allow(q.socket.remoteAddress, b?.op)) return send(429, '{"error":"Trop de demandes, patientez une minute."}'); const { status, body } = await handle(b); return send(status, JSON.stringify(body)); }
    let p; try { p = normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)).replace(/^[\\/]+nexus(?=[\\/]|$)/, ''); } catch { return send(400, ''); } if (p.endsWith(sep) || !p) p += 'index.html'; const f = join(ROOT, p);
    if (!f.startsWith(ROOT) || /[\\/](server|tests)[\\/]/.test(p) || /[\\/]\./.test(p)) return send(404, ''); try { send(200, await readFile(f), TYPES[extname(f)] || 'application/octet-stream'); } catch { send(404, ''); }
  });
  return new Promise(ok => srv.listen(port, () => ok({ port: srv.address().port, store, close: async () => { clearInterval(timer); srv.close(); srv.closeAllConnections(); await flush(); } })));
}
if (process.argv[1] === fileURLToPath(import.meta.url)) { const [, , port = 8090, file = 'classement.json'] = process.argv; const s = await serve({ port: +port, file }); console.log(`Nexus League : http://localhost:${s.port}/nexus/ (sauvegarde : ${file})`); for (const k of ['SIGINT', 'SIGTERM']) process.on(k, async () => { await s.close(); process.exit(0); }); }
