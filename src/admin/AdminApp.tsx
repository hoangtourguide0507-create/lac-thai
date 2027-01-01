import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { CONTENT_FILES, ContentKey } from '../content/content-schemas';
import { GitHubClient } from './lib/github';
import { CLASSIC_TOKEN_ERROR, tokenStore } from './lib/tokenStore';
import { AdminProvider } from './AdminContext';
import { LoginScreen } from './components/LoginScreen';
import { DeployStatus } from './components/DeployStatus';
import { ContentEditor } from './components/ContentEditor';
import { BlogManager } from './components/BlogManager';
import './admin.css';

export { TOKEN_KEY } from './lib/tokenStore';

type Session = { status: 'out' | 'checking'; error: string } | { status: 'in'; login: string };

export interface AdminAppProps {
  createClient?: (token: string) => GitHubClient;
}

const defaultCreateClient = (token: string) => new GitHubClient(token);

/** /admin: edit every text and photo of the website, and publish journal posts. */
const AdminPanel: React.FC<AdminAppProps> = ({ createClient = defaultCreateClient }) => {
  const [stored] = useState(() => tokenStore.read());
  const [token, setToken] = useState<string | null>(stored?.token ?? null);
  const [remember, setRemember] = useState(stored?.remembered ?? false);
  const [session, setSession] = useState<Session>(() => (token ? { status: 'checking', error: '' } : { status: 'out', error: '' }));
  const [section, setSection] = useState<ContentKey>('blog-posts');
  const [lastSaveSha, setLastSaveSha] = useState<string | null>(null);
  const client = useMemo(() => (token ? createClient(token) : null), [token, createClient]);

  useEffect(() => {
    document.title = 'Quản trị nội dung | Nhà hàng Lạc Thái';
    let meta = document.querySelector('meta[name="robots"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.setAttribute('name', 'robots');
      document.head.appendChild(meta);
    }
    meta.setAttribute('content', 'noindex, nofollow');
  }, []);

  useEffect(() => {
    if (!client) return;
    let cancelled = false;
    setSession({ status: 'checking', error: '' });
    client
      .verify()
      .then((login) => {
        if (cancelled) return;
        tokenStore.save(token!, remember);
        setSession({ status: 'in', login });
      })
      .catch((e: Error) => {
        if (cancelled) return;
        tokenStore.clear();
        setToken(null);
        setSession({ status: 'out', error: e.message });
      });
    return () => {
      cancelled = true;
    };
    // `remember` is read when the token is checked; it only changes together with a new token.
  }, [client, token]);

  const onSaved = useCallback((sha: string) => setLastSaveSha(sha), []);

  if (!client || session.status !== 'in') {
    return (
      <div className="admin-root">
        <LoginScreen
          checking={session.status === 'checking'}
          error={session.status === 'in' ? '' : session.error}
          onSubmit={(t, keep) => {
            if (!t.startsWith('github_pat_')) {
              setSession({ status: 'out', error: CLASSIC_TOKEN_ERROR });
              return;
            }
            setRemember(keep);
            setToken(t);
          }}
        />
      </div>
    );
  }

  const spec = CONTENT_FILES.find((s) => s.key === section)!;
  const logout = () => {
    tokenStore.clear();
    setToken(null);
    setSession({ status: 'out', error: '' });
  };

  return (
    <AdminProvider client={client} onSaved={onSaved}>
      <div className="admin-root">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 bg-white px-4 py-3 sm:px-8">
          <div className="flex items-center gap-3">
            <span className="font-semibold text-stone-900">Lạc Thái · Quản trị</span>
            <DeployStatus client={client} lastSaveSha={lastSaveSha} />
          </div>
          <div className="flex items-center gap-4 text-sm">
            <a href={import.meta.env.BASE_URL} target="_blank" rel="noreferrer" className="text-stone-600 hover:text-stone-900">
              Xem website ↗
            </a>
            <span className="text-stone-500">{session.login}</span>
            <button type="button" className="text-stone-600 hover:text-stone-900" onClick={logout}>
              Đăng xuất
            </button>
          </div>
        </header>
        <div className="flex flex-col md:flex-row">
          <nav aria-label="Mục quản trị" className="border-b border-stone-200 bg-white md:min-h-[calc(100vh-57px)] md:w-60 md:border-b-0 md:border-r">
            <ul className="flex gap-1 overflow-x-auto p-2 md:flex-col">
              {CONTENT_FILES.map((s) => (
                <li key={s.key}>
                  <button
                    type="button"
                    aria-current={s.key === section ? 'page' : undefined}
                    className={`w-full whitespace-nowrap rounded-md px-3 py-2 text-left text-sm ${
                      s.key === section ? 'bg-emerald-900 text-white' : 'text-stone-700 hover:bg-stone-100'
                    }`}
                    onClick={() => setSection(s.key)}
                  >
                    {s.label}
                  </button>
                </li>
              ))}
            </ul>
          </nav>
          <main className="min-w-0 flex-1 px-4 py-6 sm:px-8">
            {section === 'blog-posts' ? <BlogManager /> : <ContentEditor key={spec.key} spec={spec} />}
          </main>
        </div>
      </div>
    </AdminProvider>
  );
};

/**
 * Another website could show /admin inside its own page and trick the admin into clicking.
 * GitHub Pages cannot send the header that forbids this, so the page refuses by itself.
 */
const AdminApp: React.FC<AdminAppProps & { framed?: boolean }> = ({ framed = window.top !== window.self, ...props }) =>
  framed ? (
    <p role="alert">Trang quản trị không mở được bên trong website khác. Hãy mở trực tiếp lacthai.vn/admin.</p>
  ) : (
    <AdminPanel {...props} />
  );

export default AdminApp;
