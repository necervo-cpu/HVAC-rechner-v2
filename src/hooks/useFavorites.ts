import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { loadFavorites, saveFavorites, toggleInList } from '../lib/favorites';

export interface FavoritesApi {
  /** Angepinnte Modul-IDs in der Reihenfolge des Anpinnens */
  favorites: string[];
  isFavorite: (id: string) => boolean;
  toggleFavorite: (id: string) => void;
  clearFavorites: () => void;
}

/** Zustand + dauerhafte Speicherung in localStorage (vom Provider genutzt). */
export function useFavoritesState(): FavoritesApi {
  const [favorites, setFavorites] = useState<string[]>(() => loadFavorites());

  useEffect(() => {
    saveFavorites(favorites);
  }, [favorites]);

  const isFavorite = useCallback((id: string) => favorites.includes(id), [favorites]);
  const toggleFavorite = useCallback(
    (id: string) => setFavorites((prev) => toggleInList(prev, id)),
    []
  );
  const clearFavorites = useCallback(() => setFavorites([]), []);

  return useMemo(
    () => ({ favorites, isFavorite, toggleFavorite, clearFavorites }),
    [favorites, isFavorite, toggleFavorite, clearFavorites]
  );
}

/** Ohne Provider (z. B. in Tests) gibt es keine Favoriten, Änderungen sind wirkungslos. */
const FALLBACK_API: FavoritesApi = {
  favorites: [],
  isFavorite: () => false,
  toggleFavorite: () => {},
  clearFavorites: () => {},
};

export const FavoritesContext = createContext<FavoritesApi>(FALLBACK_API);

export function useFavorites(): FavoritesApi {
  return useContext(FavoritesContext);
}
