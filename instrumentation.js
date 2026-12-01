const PING_INTERVAL_MS = 13 * 60 * 1000; // 13 minutes (Render sleeps after 15 minutes of inactivity)

export async function register() {
  if (
    process.env.NEXT_RUNTIME !== 'nodejs' ||
    process.env.NODE_ENV !== 'production' ||
    process.env.NEXT_PHASE === 'phase-production-build'
  ) {
    return;
  }

  if (globalThis.__vhKeepAliveStarted) {
    return;
  }
  globalThis.__vhKeepAliveStarted = true;

  const baseUrl = (
    process.env.KEEP_ALIVE_URL ||
    process.env.RENDER_EXTERNAL_URL ||
    'https://vedayurhealthcare.com'
  ).replace(/\/+$/, '');

  const healthUrl = `${baseUrl}/api/health`;

  const pingSelf = async () => {
    try {
      const res = await fetch(healthUrl, {
        method: 'GET',
        headers: {
          'User-Agent': 'VedayurKeepAlive/1.0',
          'Cache-Control': 'no-cache',
        },
        signal: AbortSignal.timeout(10000),
      });
      console.log(`[KeepAlive] Pinged ${healthUrl} -> ${res.status}`);
    } catch (err) {
      console.warn(`[KeepAlive] Ping failed for ${healthUrl}:`, err?.message || err);
    }
  };

  console.log(`[KeepAlive] Self-ping scheduled every 13m for ${healthUrl}`);
  const timer = setInterval(pingSelf, PING_INTERVAL_MS);
  if (typeof timer.unref === 'function') {
    timer.unref();
  }
}
