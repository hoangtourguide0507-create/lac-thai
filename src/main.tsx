import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './App';
import '@fontsource/playfair-display/vietnamese-400.css';
import '@fontsource/playfair-display/vietnamese-400-italic.css';
import '@fontsource/playfair-display/vietnamese-500.css';
import '@fontsource/playfair-display/latin-400.css';
import '@fontsource/playfair-display/latin-400-italic.css';
import '@fontsource/playfair-display/latin-500.css';
import '@fontsource/quicksand/vietnamese-400.css';
import '@fontsource/quicksand/vietnamese-500.css';
import '@fontsource/quicksand/vietnamese-600.css';
import '@fontsource/quicksand/latin-400.css';
import '@fontsource/quicksand/latin-500.css';
import '@fontsource/quicksand/latin-600.css';
import './index.css';

const rootElement = document.getElementById('root');
if (rootElement) {
  ReactDOM.createRoot(rootElement).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
}
