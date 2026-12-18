export type Progress = Record<string, boolean | number | string>;
type Snapshot = Record<string, [number, Progress[string]]>;

export function createSyncCode(): string {
  if (!globalThis.crypto?.getRandomValues) throw new Error('Güvenli bağlantı gerekli.');
  const bytes = globalThis.crypto.getRandomValues(new Uint8Array(32));
  return Array.from(bytes, n => n.toString(16).padStart(2, '0')).join('');
}

export async function getCloudFeatures(): Promise<{ sync: boolean; ai: boolean }> {
  try {
    const response = await fetch('/api/features', { cache: 'no-store', signal: AbortSignal.timeout(7000) });
    if (response.ok) {
      const body = await response.json();
      return { sync: body.sync === true, ai: body.ai === true };
    }
  } catch { /* Standalone Expo and offline clients still support local study. */ }
  return { sync: false, ai: false };
}

export async function syncProgress(code: string, local: Progress, changedAt: Record<string, number> = {}): Promise<Progress> {
  const token = code.trim().toLowerCase();
  if (!/^[0-9a-f]{64}$/.test(token)) throw new Error('64 karakterlik eşleştirme kodunu kontrol et.');
  if (!globalThis.crypto?.subtle) throw new Error('Eşitleme için HTTPS gerekli.');
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token));
  const storageKey = 'academy-sync-' + Array.from(new Uint8Array(digest), n => n.toString(16).padStart(2, '0')).join('');
  const previous: Snapshot = JSON.parse(localStorage.getItem(storageKey) || '{}');
  const modified = Date.now();
  const changes: Snapshot = Object.create(null);
  for (const [key, value] of Object.entries(local)) {
    if (previous[key]?.[1] !== value || changedAt[key] > previous[key]?.[0]) {
      changes[key] = [changedAt[key] || modified, value];
    }
  }
  let response;
  try {
    response = await fetch('/api/sync', {
      method: 'POST', redirect: 'error', signal: AbortSignal.timeout(20000),
      headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
      body: JSON.stringify(changes),
    });
  } catch { throw new Error('Eşitleme sunucusuna ulaşılamadı.'); }
  if (!response.headers.get('content-type')?.includes('application/json')) throw new Error('Bulut eşitlemesi etkin değil.');
  const snapshot = await response.json();
  if (!response.ok) throw new Error(snapshot.error || 'Eşitleme başarısız.');
  localStorage.setItem(storageKey, JSON.stringify(snapshot));
  return Object.fromEntries(Object.entries(snapshot as Snapshot).map(([key, pair]) => [key, pair[1]]));
}
