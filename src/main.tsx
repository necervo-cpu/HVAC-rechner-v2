import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/icons.css';
import './index.css';
import { App } from './App';
import { CalcPresetsProvider } from './hooks/CalcPresetsProvider';
import { FavoritesProvider } from './hooks/FavoritesProvider';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <CalcPresetsProvider>
      <FavoritesProvider>
        <App />
      </FavoritesProvider>
    </CalcPresetsProvider>
  </StrictMode>
);
