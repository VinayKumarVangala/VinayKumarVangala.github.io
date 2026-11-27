const API = 'https://api.github.com';
const USER_AGENT = 'vk-workspace-sync';

export class GitHubClient {
  readonly errors: string[] = [];

  constructor(private readonly token: string | undefined) {}

  get canUseGraphQL() {
    return Boolean(this.token);
  }

  private headers(accept = 'application/vnd.github+json') {
    return {
      Accept: accept,
      'User-Agent': USER_AGENT,
      ...(this.token ? { Authorization: `Bearer ${this.token}` } : {}),
    };
  }

  /** REST GET. Returns null (and records why) instead of throwing, so one failure never stops the sync. */
  async get<T>(path: string): Promise<T | null> {
    try {
      const res = await fetch(path.startsWith('http') ? path : `${API}${path}`, { headers: this.headers() });
      if (!res.ok) {
        const remaining = res.headers.get('x-ratelimit-remaining');
        this.errors.push(`${res.status} ${path}${remaining === '0' ? ' (rate limit reached)' : ''}`);
        return null;
      }
      return (await res.json()) as T;
    } catch (error) {
      this.errors.push(`network error ${path}: ${(error as Error).message}`);
      return null;
    }
  }

  /**
   * Raw file body (README markdown). `null` means the file does not exist (404);
   * `undefined` means the request failed, so callers can keep their previous data.
   */
  async getRaw(path: string): Promise<string | null | undefined> {
    try {
      const res = await fetch(`${API}${path}`, { headers: this.headers('application/vnd.github.raw+json') });
      if (res.status === 404) return null;
      if (!res.ok) {
        this.errors.push(`${res.status} ${path}${res.headers.get('x-ratelimit-remaining') === '0' ? ' (rate limit reached)' : ''}`);
        return undefined;
      }
      return await res.text();
    } catch (error) {
      this.errors.push(`network error ${path}: ${(error as Error).message}`);
      return undefined;
    }
  }

  async graphql<T>(query: string, variables: Record<string, unknown>): Promise<T | null> {
    if (!this.token) return null;
    try {
      const res = await fetch(`${API}/graphql`, {
        method: 'POST',
        headers: { ...this.headers(), 'Content-Type': 'application/json' },
        body: JSON.stringify({ query, variables }),
      });
      const body = (await res.json()) as { data?: T; errors?: Array<{ message: string }> };
      if (!res.ok || body.errors?.length) {
        this.errors.push(`graphql: ${body.errors?.map((e) => e.message).join('; ') ?? res.status}`);
        return null;
      }
      return body.data ?? null;
    } catch (error) {
      this.errors.push(`graphql network error: ${(error as Error).message}`);
      return null;
    }
  }

  async download(url: string): Promise<Buffer | null> {
    try {
      const res = await fetch(url, { headers: { 'User-Agent': USER_AGENT } });
      return res.ok ? Buffer.from(await res.arrayBuffer()) : null;
    } catch {
      return null;
    }
  }
}
