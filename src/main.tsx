import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { DirectionProvider } from '@/components/foundations/direction/direction';
import './index.css';
import App from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <DirectionProvider locale="pt-PT">
      <App />
    </DirectionProvider>
  </StrictMode>,
);
