import React from 'react';
import ReactDOM from 'react-dom/client';
import '@fontsource-variable/inter/wght.css';
import '@fontsource-variable/jetbrains-mono/wght.css';
import '@fontsource-variable/source-serif-4/wght.css';
import '../styles/globals.css';
import './admin.css';
import { AdminApp } from './AdminApp';
import { reloadOnStaleChunks } from '../lib/reloadOnStaleChunks';

reloadOnStaleChunks();

ReactDOM.createRoot(document.getElementById('admin-root')!).render(
  <React.StrictMode>
    <AdminApp />
  </React.StrictMode>,
);
