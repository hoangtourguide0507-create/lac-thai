export const TOKEN_KEY = 'lacthai-admin-token';
/** A remembered token is forgotten after this long, so a lost or shared device does not stay signed in. */
export const REMEMBER_DAYS = 30;
const DAY_MS = 24 * 60 * 60 * 1000;

interface Remembered {
  token: string;
  savedAt: number;
}

/**
 * The token lives in sessionStorage (gone when the browser closes) unless the admin
 * ticks "remember", then in localStorage for at most REMEMBER_DAYS.
 */
export const tokenStore = {
  read(now = Date.now()): { token: string; remembered: boolean } | null {
    const session = sessionStorage.getItem(TOKEN_KEY);
    if (session) return { token: session, remembered: false };
    const raw = localStorage.getItem(TOKEN_KEY);
    if (!raw) return null;
    try {
      const saved = JSON.parse(raw) as Remembered;
      if (typeof saved.token === 'string' && typeof saved.savedAt === 'number' && now - saved.savedAt < REMEMBER_DAYS * DAY_MS) {
        return { token: saved.token, remembered: true };
      }
    } catch {
      // A bare token from an older version: ask for it again.
    }
    localStorage.removeItem(TOKEN_KEY);
    return null;
  },
  save(token: string, remember: boolean, now = Date.now()) {
    this.clear();
    if (remember) localStorage.setItem(TOKEN_KEY, JSON.stringify({ token, savedAt: now } satisfies Remembered));
    else sessionStorage.setItem(TOKEN_KEY, token);
  },
  clear() {
    sessionStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(TOKEN_KEY);
  },
};

export const CLASSIC_TOKEN_ERROR =
  'Chỉ dùng mã loại Fine-grained (bắt đầu bằng github_pat_), giới hạn cho kho lac-thai. Mã loại cũ (ghp_) mở quyền vào mọi kho của tài khoản nên không được chấp nhận.';
