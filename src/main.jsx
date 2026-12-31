import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './styles.css';
import './care.css';
import './game/wardrobe.css';
import './accessibility.css';
import './game/shop.css';
import './game/careInteraction.css';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
