import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export function configure({ ai = false, local = false } = {}) {
  const root = new URL('../', import.meta.url);
  const config = JSON.parse(readFileSync(new URL('wrangler.jsonc', root), 'utf8'));
  const id = local ? undefined : process.env.ACADEMY_D1_ID;
  if (!id && !ai && !local) throw new Error('ACADEMY_D1_ID ortam değişkenini tanımla.');
  if (id || local) {
    if (id && !/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(id)) throw new Error('Geçersiz D1 kimliği');
    config.d1_databases = [{
      binding: 'DB', database_name: 'academy-progress', database_id: id,
      migrations_dir: '../migrations',
    }];
  }
  config.main = ai ? '../worker/teacher.mjs' : '../worker/index.mjs';
  config.assets.directory = '../dist';
  config.$schema = '../node_modules/wrangler/config-schema.json';
  if (ai) {
    config.ai = { binding: 'AI' };
    config.ratelimits.push({ name: 'AI_LIMIT', namespace_id: '801462', simple: { limit: 6, period: 60 } });
  }
  mkdirSync(new URL('.wrangler/', root), { recursive: true });
  writeFileSync(new URL(local ? '.wrangler/local.json' : '.wrangler/academy.json', root), JSON.stringify(config, null, 2));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) configure({local: process.argv.includes('--local')});
