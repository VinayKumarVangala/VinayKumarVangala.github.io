/**
 * Minimal GitHub contents API client for the admin page. The token never leaves the browser
 * except in requests to api.github.com.
 */
export interface RepoTarget {
  owner: string;
  repo: string;
  branch: string;
}

export const DEFAULT_TARGET: RepoTarget = { owner: 'VinayKumarVangala', repo: 'VinayKumarVangala.github.io', branch: 'v2' };

export interface RepoFile {
  path: string;
  sha: string;
  text: string;
}

export interface DirEntry {
  name: string;
  path: string;
  sha: string;
  type: 'file' | 'dir';
  download_url: string | null;
}

export class GitHubError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

const utf8ToBase64 = (text: string) => {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(binary);
};

const base64ToUtf8 = (base64: string) => new TextDecoder().decode(Uint8Array.from(atob(base64.replace(/\n/g, '')), (c) => c.charCodeAt(0)));

export const fileToBase64 = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(',')[1] ?? '');
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });

export class GitHubClient {
  constructor(
    private readonly token: string,
    readonly target: RepoTarget = DEFAULT_TARGET,
  ) {}

  private async request<T>(path: string, init: RequestInit = {}): Promise<T> {
    const res = await fetch(`https://api.github.com${path}`, {
      ...init,
      headers: {
        Accept: 'application/vnd.github+json',
        Authorization: `Bearer ${this.token}`,
        'X-GitHub-Api-Version': '2022-11-28',
        ...(init.body ? { 'Content-Type': 'application/json' } : {}),
      },
    });
    if (!res.ok) {
      const body = (await res.json().catch(() => ({}))) as { message?: string };
      throw new GitHubError(body.message ?? res.statusText, res.status);
    }
    return (res.status === 204 ? undefined : await res.json()) as T;
  }

  private contents(path: string) {
    const { owner, repo } = this.target;
    return `/repos/${owner}/${repo}/contents/${path.split('/').map(encodeURIComponent).join('/')}`;
  }

  /** Confirms the token can push to the repository; returns the signed-in login. */
  async verify() {
    const { owner, repo, branch } = this.target;
    const repoInfo = await this.request<{ permissions?: { push?: boolean } }>(`/repos/${owner}/${repo}`);
    if (!repoInfo.permissions?.push) throw new GitHubError('This token cannot write to the repository. It needs Contents: Read and write.', 403);
    await this.request(`/repos/${owner}/${repo}/branches/${encodeURIComponent(branch)}`);
    const user = await this.request<{ login: string }>('/user').catch(() => ({ login: owner }));
    return user.login;
  }

  async getFile(path: string): Promise<RepoFile> {
    const data = await this.request<{ sha: string; content: string }>(`${this.contents(path)}?ref=${encodeURIComponent(this.target.branch)}`);
    return { path, sha: data.sha, text: base64ToUtf8(data.content) };
  }

  async listDir(path: string): Promise<DirEntry[]> {
    try {
      return await this.request<DirEntry[]>(`${this.contents(path)}?ref=${encodeURIComponent(this.target.branch)}`);
    } catch (error) {
      if (error instanceof GitHubError && error.status === 404) return [];
      throw error;
    }
  }

  /** Creates or updates a file in one commit. `sha` is required when updating. Returns the commit URL. */
  async putFile(path: string, content: { text: string } | { base64: string }, message: string, sha?: string) {
    const res = await this.request<{ content: { sha: string }; commit: { html_url: string } }>(this.contents(path), {
      method: 'PUT',
      body: JSON.stringify({
        message,
        content: 'text' in content ? utf8ToBase64(content.text) : content.base64,
        branch: this.target.branch,
        ...(sha ? { sha } : {}),
      }),
    });
    return { sha: res.content.sha, commitUrl: res.commit.html_url };
  }

  async deleteFile(path: string, sha: string, message: string) {
    const res = await this.request<{ commit: { html_url: string } }>(this.contents(path), {
      method: 'DELETE',
      body: JSON.stringify({ message, sha, branch: this.target.branch }),
    });
    return { commitUrl: res.commit.html_url };
  }

  /**
   * Starts .github/workflows/refresh-site.yml on the default branch, which crawls the coding profiles
   * and republishes. A repository_dispatch needs only the Contents permission the admin token already has.
   */
  async requestProfileCrawl() {
    const { owner, repo } = this.target;
    await this.request(`/repos/${owner}/${repo}/dispatches`, { method: 'POST', body: JSON.stringify({ event_type: 'refresh-profiles' }) });
  }

  get actionsUrl() {
    return `https://github.com/${this.target.owner}/${this.target.repo}/actions`;
  }
}
