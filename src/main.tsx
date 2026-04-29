import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './app/App';
import './theme/variables.css';
import './theme/tailwind.css';
import './app.css';

const root = createRoot(document.getElementById('root')!);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);