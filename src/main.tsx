import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './app/App';
import { applyThemeToDocument, loadSavedTheme } from './stores/themeStore';
import { reloadOnStaleChunks } from './lib/reloadOnStaleChunks';
import '@fontsource-variable/inter/wght.css';
import '@fontsource-variable/jetbrains-mono/wght.css';
import './styles/globals.css';
import './styles/skins.css';

applyThemeToDocument(loadSavedTheme());
reloadOnStaleChunks();

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
