const LAST_RELOAD_KEY = 'vk-stale-chunk-reload';
const RETRY_WINDOW_MS = 60_000;

/**
 * After a deploy, a page loaded earlier (or served from cache) still points at code files the
 * new build removed, so opening an app 404s. Reloading once fetches the current page. A second
 * failure within a minute is left to the window's error boundary, so this can never loop.
 */
export const reloadOnStaleChunks = () => {
  window.addEventListener('vite:preloadError', (event) => {
    const lastReload = Number(sessionStorage.getItem(LAST_RELOAD_KEY) ?? 0);
    if (Date.now() - lastReload < RETRY_WINDOW_MS) return;
    sessionStorage.setItem(LAST_RELOAD_KEY, String(Date.now()));
    event.preventDefault();
    window.location.reload();
  });
};
