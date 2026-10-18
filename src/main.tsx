import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './App';
import '@fontsource/cormorant/vietnamese-300.css';
import '@fontsource/cormorant/vietnamese-300-italic.css';
import '@fontsource/cormorant/vietnamese-500.css';
import '@fontsource/cormorant/latin-300.css';
import '@fontsource/cormorant/latin-300-italic.css';
import '@fontsource/cormorant/latin-500.css';
import '@fontsource/be-vietnam-pro/vietnamese-300.css';
import '@fontsource/be-vietnam-pro/vietnamese-400.css';
import '@fontsource/be-vietnam-pro/vietnamese-500.css';
import '@fontsource/be-vietnam-pro/latin-300.css';
import '@fontsource/be-vietnam-pro/latin-400.css';
import '@fontsource/be-vietnam-pro/latin-500.css';
import './index.css';

const rootElement = document.getElementById('root');
if (rootElement) {
  ReactDOM.createRoot(rootElement).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
}
