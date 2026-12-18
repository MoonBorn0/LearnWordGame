const { execFileSync } = require('node:child_process');

const url = process.env.EXPO_PUBLIC_API_URL_WEB || process.env.EXPO_PUBLIC_API_URL;
if (url && !url.startsWith('https://')) {
  throw new Error('Cloudflare için HTTPS API adresi kullan veya API değişkenlerini kaldır.');
}

execFileSync(process.execPath, [require.resolve('expo/bin/cli'), 'export', '--platform', 'web'], {
  stdio: 'inherit',
  env: {
    ...process.env,
    EXPO_NO_DOTENV: '1',
    EXPO_PUBLIC_CLOUD: url ? 'connected' : 'standalone',
  },
});
