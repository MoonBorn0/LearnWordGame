export const json = (body, status = 200) => Response.json(body, {
  status, headers: { 'Cache-Control': 'no-store' },
});

export async function bodyOf(request, limit) {
  if (!request.headers.get('content-type')?.startsWith('application/json')) return null;
  const reader = request.body?.getReader();
  if (!reader) return null;
  const decoder = new TextDecoder();
  let text = '';
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    limit -= value.byteLength;
    if (limit < 0) {
      await reader.cancel();
      return null;
    }
    text += decoder.decode(value, { stream: true });
  }
  try { return JSON.parse(text + decoder.decode()); } catch { return null; }
}

function valid(entries) {
  return entries && typeof entries === 'object' && !Array.isArray(entries)
    && Object.keys(entries).length <= 6000
    && Object.entries(entries).every(([key, pair]) => key.length && key.length <= 160
      && !['__proto__', 'constructor', 'prototype'].includes(key)
      && Array.isArray(pair) && pair.length === 2
      && Number.isSafeInteger(pair[0]) && pair[0] > 0
      && (typeof pair[1] === 'boolean' || Number.isFinite(pair[1])
        || (typeof pair[1] === 'string' && pair[1].length <= 8192)));
}

async function sync(request, env) {
  if (!env.DB || !env.SYNC_LIMIT) return json({ error: 'Bulut eşitlemesi etkin değil.' }, 503);
  const auth = request.headers.get('Authorization') || '';
  if (!/^Bearer [a-f0-9]{64}$/.test(auth)) return json({ error: 'Geçersiz eşleştirme kodu.' }, 401);
  const key = request.headers.get('CF-Connecting-IP') || 'local';
  if (!(await env.SYNC_LIMIT.limit({ key })).success) return json({ error: 'Bir dakika sonra tekrar dene.' }, 429);
  const entries = await bodyOf(request, 524288);
  if (!valid(entries)) return json({ error: 'Geçersiz veya fazla büyük ilerleme kaydı.' }, 400);
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(auth));
  const owner = Array.from(new Uint8Array(hash), n => n.toString(16).padStart(2, '0')).join('');
  const now = Date.now();
  for (let attempt = 0; attempt < 4; attempt++) {
    const row = await env.DB.prepare('SELECT revision, snapshot FROM academy_progress WHERE owner_hash = ?').bind(owner).first();
    const merged = Object.assign(Object.create(null), row ? JSON.parse(row.snapshot) : {});
    let dirty = false;
    for (const [id, [timestamp, value]] of Object.entries(entries)) {
      const time = Math.min(timestamp, now);
      if (!merged[id] || merged[id][0] < time) {
        merged[id] = [time, value];
        dirty = true;
      }
    }
    if (!dirty) return json(merged);
    const snapshot = JSON.stringify(merged);
    if (Object.keys(merged).length > 6000 || new TextEncoder().encode(snapshot).length > 524288) {
      return json({ error: 'Eşitleme kapasitesi doldu.' }, 413);
    }
    const result = row
      ? await env.DB.prepare('UPDATE academy_progress SET snapshot = ?, revision = revision + 1 WHERE owner_hash = ? AND revision = ?')
        .bind(snapshot, owner, row.revision).run()
      : await env.DB.prepare('INSERT OR IGNORE INTO academy_progress VALUES (?, 1, ?)').bind(owner, snapshot).run();
    if (result.meta.changes === 1) return json(merged);
  }
  return json({ error: 'Eşzamanlı işlem var, tekrar dene.' }, 409);
}

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (pathname === '/api/features') return json({ sync: !!(env.DB && env.SYNC_LIMIT), ai: !!(env.AI && env.AI_LIMIT) });
    if (pathname === '/api/sync' && request.method === 'POST') {
      try { return await sync(request, env); } catch { return json({ error: 'Eşitleme yapılamadı. D1 ayarlarını kontrol et.' }, 503); }
    }
    if (pathname.startsWith('/api/')) return json({ error: 'Bu özellik etkin değil.' }, 404);
    return env.ASSETS.fetch(request);
  },
};
