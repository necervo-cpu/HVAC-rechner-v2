import type { ReactNode } from 'react';
import { FavoritesContext, useFavoritesState } from './useFavorites';

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const api = useFavoritesState();
  return <FavoritesContext.Provider value={api}>{children}</FavoritesContext.Provider>;
}
