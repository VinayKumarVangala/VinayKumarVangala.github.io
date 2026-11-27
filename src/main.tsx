import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './app/App';
import { applyThemeToDocument, loadSavedTheme } from './stores/themeStore';
import './styles/globals.css';

applyThemeToDocument(loadSavedTheme());

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
