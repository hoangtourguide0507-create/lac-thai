import { readFileSync } from 'node:fs';
import type { DeployRun, FileChange, GitHubClient } from '../lib/github';

/** In-memory stand-in for the GitHub repository, holding the frozen test content. */
export class FakeClient {
  files = new Map<string, { text: string; sha: string }>();
  commits: Array<{ message: string; changes: FileChange[]; expected: Record<string, string> }> = [];
  verifyResult: Promise<string> = Promise.resolve('hoang');
  failRead = 0;
  failCommit: Error | null = null;
  deploy: DeployRun | null = { status: 'completed', conclusion: 'success', htmlUrl: 'https://example.test/run', createdAt: '', headSha: 'old' };
  private n = 0;

  constructor() {
    for (const name of [
      'blog-posts',
      'pages',
      'brand',
      'branches',
      'bars',
      'galleries',
      'featured-menu',
      'branch-menus',
      'branch-menu-categories',
      'legal',
    ]) {
      this.files.set(`src/content/${name}.json`, {
        text: readFileSync(`src/test-fixtures/content/${name}.json`, 'utf8'),
        sha: `sha-${name}`,
      });
    }
  }

  verify = vi.fn(() => this.verifyResult);

  readFile = vi.fn(async (path: string) => {
    if (this.failRead > 0) {
      this.failRead -= 1;
      throw new Error('Không tải được');
    }
    const f = this.files.get(path)!;
    return { path, text: f.text, sha: f.sha };
  });

  commit = vi.fn(async (message: string, changes: FileChange[], expected: Record<string, string> = {}) => {
    if (this.failCommit) throw this.failCommit;
    this.commits.push({ message, changes, expected });
    this.n += 1;
    for (const c of changes) this.files.set(c.path, { text: c.content, sha: `sha-${this.n}` });
    return `commit-${this.n}`;
  });

  latestDeploy = vi.fn(async () => this.deploy);

  /** The content of a file as last saved. */
  json(name: string): any {
    return JSON.parse(this.files.get(`src/content/${name}.json`)!.text);
  }

  asClient(): GitHubClient {
    return this as unknown as GitHubClient;
  }
}
