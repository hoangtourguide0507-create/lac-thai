/**
 * Minimal GitHub REST client used by /admin to read the content files and to save
 * changes as one commit on the website's branch. The deploy workflow then rebuilds
 * the site, so a save goes live a few minutes later.
 *
 * The admin signs in with a fine-grained personal access token limited to this
 * repository (Contents: read and write, Actions: read). It never leaves the browser
 * except in requests to api.github.com.
 */

export interface RepoRef {
  owner: string;
  repo: string;
  branch: string;
}

export interface FileChange {
  path: string;
  /** UTF-8 text, or base64 when `encoding` is 'base64' (images). */
  content: string;
  encoding?: 'utf-8' | 'base64';
}

export interface LoadedFile {
  path: string;
  text: string;
  sha: string;
}

export interface DeployRun {
  status: 'queued' | 'in_progress' | 'completed' | string;
  conclusion: 'success' | 'failure' | 'cancelled' | null | string;
  htmlUrl: string;
  createdAt: string;
  headSha: string;
}

export class GitHubError extends Error {
  constructor(
    message: string,
    public readonly status: number
  ) {
    super(message);
    this.name = 'GitHubError';
  }
}

export const DEFAULT_REPO: RepoRef = {
  owner: 'hoangtourguide0507-create',
  repo: 'lac-thai',
  branch: 'main',
};

/** UTF-8 safe base64 helpers (atob/btoa only handle Latin-1). */
export function utf8ToBase64(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  bytes.forEach((b) => (binary += String.fromCharCode(b)));
  return btoa(binary);
}

export function base64ToUtf8(b64: string): string {
  const binary = atob(b64.replace(/\s/g, ''));
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

const MESSAGES: Record<number, string> = {
  401: 'Mã truy cập không đúng hoặc đã hết hạn. Vui lòng đăng nhập lại.',
  403: 'Mã truy cập không có quyền này (cần quyền Contents: Read and write).',
  404: 'Không tìm thấy kho mã hoặc tệp. Kiểm tra mã truy cập có được cấp cho kho lac-thai.',
  409: 'Website vừa được thay đổi ở nơi khác. Vui lòng tải lại rồi lưu lại.',
  422: 'GitHub từ chối thay đổi. Vui lòng tải lại rồi thử lại.',
};

export class GitHubClient {
  private readonly api = 'https://api.github.com';

  constructor(
    private readonly token: string,
    public readonly ref: RepoRef = DEFAULT_REPO,
    private readonly fetchImpl: typeof fetch = (...args) => fetch(...args)
  ) {}

  private get repoPath(): string {
    return `/repos/${this.ref.owner}/${this.ref.repo}`;
  }

  private async request<T>(path: string, init: RequestInit = {}): Promise<T> {
    const res = await this.fetchImpl(`${this.api}${path}`, {
      ...init,
      headers: {
        Accept: 'application/vnd.github+json',
        Authorization: `Bearer ${this.token}`,
        'X-GitHub-Api-Version': '2022-11-28',
        ...(init.body ? { 'Content-Type': 'application/json' } : {}),
      },
    });
    if (!res.ok) {
      throw new GitHubError(MESSAGES[res.status] ?? `Lỗi GitHub (${res.status}).`, res.status);
    }
    return (await res.json()) as T;
  }

  /** Confirms the token can write to the repository; returns the GitHub login. */
  async verify(): Promise<string> {
    const [user, repo] = await Promise.all([
      this.request<{ login: string }>('/user'),
      this.request<{ permissions?: { push?: boolean } }>(this.repoPath),
    ]);
    if (!repo.permissions?.push) {
      throw new GitHubError(MESSAGES[403], 403);
    }
    return user.login;
  }

  async readFile(path: string): Promise<LoadedFile> {
    const data = await this.request<{ content: string; sha: string }>(
      `${this.repoPath}/contents/${encodeURI(path)}?ref=${encodeURIComponent(this.ref.branch)}`
    );
    return { path, text: base64ToUtf8(data.content), sha: data.sha };
  }

  /**
   * Saves every change in one commit. `expectedShas` (path -> blob sha when loaded)
   * guards against overwriting an edit made elsewhere since the editor loaded.
   * Returns the new commit's sha.
   */
  async commit(message: string, changes: FileChange[], expectedShas: Record<string, string> = {}): Promise<string> {
    const refPath = `${this.repoPath}/git/ref/heads/${encodeURIComponent(this.ref.branch)}`;
    const head = await this.request<{ object: { sha: string } }>(refPath);
    const headCommit = await this.request<{ tree: { sha: string } }>(
      `${this.repoPath}/git/commits/${head.object.sha}`
    );

    for (const [path, sha] of Object.entries(expectedShas)) {
      const current = await this.readFile(path);
      if (current.sha !== sha) throw new GitHubError(MESSAGES[409], 409);
    }

    const tree = await Promise.all(
      changes.map(async (change) => {
        const blob = await this.request<{ sha: string }>(`${this.repoPath}/git/blobs`, {
          method: 'POST',
          body: JSON.stringify({
            content: change.content,
            encoding: change.encoding === 'base64' ? 'base64' : 'utf-8',
          }),
        });
        return { path: change.path, mode: '100644', type: 'blob', sha: blob.sha };
      })
    );

    const newTree = await this.request<{ sha: string }>(`${this.repoPath}/git/trees`, {
      method: 'POST',
      body: JSON.stringify({ base_tree: headCommit.tree.sha, tree }),
    });
    const newCommit = await this.request<{ sha: string }>(`${this.repoPath}/git/commits`, {
      method: 'POST',
      body: JSON.stringify({ message, tree: newTree.sha, parents: [head.object.sha] }),
    });
    await this.request(`${this.repoPath}/git/refs/heads/${encodeURIComponent(this.ref.branch)}`, {
      method: 'PATCH',
      body: JSON.stringify({ sha: newCommit.sha, force: false }),
    });
    return newCommit.sha;
  }

  /** Latest run of the deploy workflow, or null when it cannot be read. */
  async latestDeploy(): Promise<DeployRun | null> {
    try {
      const data = await this.request<{
        workflow_runs: Array<{
          status: string;
          conclusion: string | null;
          html_url: string;
          created_at: string;
          head_sha: string;
        }>;
      }>(`${this.repoPath}/actions/workflows/deploy.yml/runs?branch=${encodeURIComponent(this.ref.branch)}&per_page=1`);
      const run = data.workflow_runs[0];
      if (!run) return null;
      return {
        status: run.status,
        conclusion: run.conclusion,
        htmlUrl: run.html_url,
        createdAt: run.created_at,
        headSha: run.head_sha,
      };
    } catch {
      return null;
    }
  }
}
