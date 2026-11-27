import { useCallback, useEffect, useState } from 'react';
import { GitHubError, type GitHubClient } from './github';

type State<T> = { status: 'loading' } | { status: 'error'; message: string } | { status: 'ready'; data: T; sha: string };

export const describeError = (error: unknown) => {
  if (error instanceof GitHubError) {
    if (error.status === 409) return 'This file changed on GitHub after you opened it. Reload, then apply your edit again.';
    if (error.status === 401) return 'GitHub rejected the token. Sign out and paste a new one.';
    return `GitHub: ${error.message}`;
  }
  return error instanceof Error ? error.message : String(error);
};

export const toJsonText = (data: unknown) => `${JSON.stringify(data, null, 2)}\n`;

/** Loads a JSON file from the repository and commits replacements of it. */
export const useRepoJson = <T>(client: GitHubClient, path: string) => {
  const [state, setState] = useState<State<T>>({ status: 'loading' });

  const load = useCallback(async () => {
    setState({ status: 'loading' });
    try {
      const file = await client.getFile(path);
      setState({ status: 'ready', data: JSON.parse(file.text) as T, sha: file.sha });
    } catch (error) {
      setState({ status: 'error', message: describeError(error) });
    }
  }, [client, path]);

  useEffect(() => {
    void load();
  }, [load]);

  const save = useCallback(
    async (data: T, message: string) => {
      if (state.status !== 'ready') throw new Error('The file has not loaded yet');
      const result = await client.putFile(path, { text: toJsonText(data) }, message, state.sha);
      setState({ status: 'ready', data, sha: result.sha });
      return result.commitUrl;
    },
    [client, path, state],
  );

  return { state, load, save };
};
