const COOKIE_NAME = 'vh_form_lock';
const COOLDOWN_SECONDS = 864000; // 10 days

export function getLockEnd() {
  if (typeof document === 'undefined') return 0;
  const match = document.cookie.match(new RegExp('(?:^|; )' + COOKIE_NAME + '=([^;]*)'));
  if (!match) return 0;
  const exp = parseInt(match[1], 10);
  return exp > Date.now() ? exp : 0;
}

export function setLockCookie() {
  if (typeof document === 'undefined') return;
  const exp = Date.now() + COOLDOWN_SECONDS * 1000;
  document.cookie = `${COOKIE_NAME}=${exp}; max-age=${COOLDOWN_SECONDS}; path=/; SameSite=Lax`;
}

export function formatTimeRemaining(ms) {
  let s = Math.ceil(ms / 1000);
  const d = Math.floor(s / 86400);
  s = s % 86400;
  const h = Math.floor(s / 3600);
  s = s % 3600;
  const m = Math.floor(s / 60);
  s = s % 60;

  const pad = (n) => (n < 10 ? '0' + n : '' + n);
  let out = '';
  if (d > 0) {
    out += d + (d === 1 ? ' day ' : ' days ');
  }
  out += `${pad(h)}:${pad(m)}:${pad(s)}`;
  return out;
}
