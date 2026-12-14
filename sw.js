/* ITPUNK PIZZA — Service Worker, имитирующий бэкенд /api/* */
importScripts('server.js');
const idb = {
  _db: null,
  db() {
    return this._db || (this._db = new Promise((res, rej) => {
      const r = indexedDB.open('itpunk-pizza-api', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('kv');
      r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
    }));
  },
  async get(k) { const d = await this.db(); return new Promise((res, rej) => { const q = d.transaction('kv').objectStore('kv').get(k); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); }); },
  async set(k, v) { const d = await this.db(); return new Promise((res, rej) => { const t = d.transaction('kv', 'readwrite'); t.objectStore('kv').put(v, k); t.oncomplete = () => res(); t.onerror = () => rej(t.error); }); }
};
const server = self.ITPUNK_SERVER.createServer(idb);
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url), base = new URL('./', self.registration.scope).pathname + 'api/';
  if (url.origin !== location.origin || !url.pathname.startsWith(base)) return;
  e.respondWith((async () => {
    let body = null;
    try { const t = await e.request.text(); body = t ? JSON.parse(t) : null; } catch (err) { return new Response(JSON.stringify({ message: 'Invalid JSON body' }), { status: 400, headers: { 'Content-Type': 'application/json; charset=utf-8' } }); }
    const res = await server.handle({ method: e.request.method, path: url.pathname.slice(base.length), query: url.searchParams, body, auth: e.request.headers.get('Authorization'), cart: e.request.headers.get('X-Cart-Token') });
    await new Promise(r => setTimeout(r, res.delay));
    return new Response(res.status === 204 ? null : JSON.stringify(res.body), { status: res.status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'X-Powered-By': 'ITPUNK Pizza API', 'Cache-Control': 'no-store' } });
  })());
});
