const TOKEN_KEY = 'vk-admin-token';

/** The token stays in this browser: sessionStorage by default, localStorage only when asked to remember it. */
export const loadToken = () => sessionStorage.getItem(TOKEN_KEY) ?? localStorage.getItem(TOKEN_KEY) ?? '';

export const saveToken = (token: string, remember: boolean) => {
  sessionStorage.setItem(TOKEN_KEY, token);
  if (remember) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
};

export const clearToken = () => {
  sessionStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(TOKEN_KEY);
};
