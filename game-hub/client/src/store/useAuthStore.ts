import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface AuthState {
  token: string | null;
  user: { id: string; username: string; email: string; favoriteGames?: string[] } | null;
  setAuth: (token: string, user: any) => void;
  logout: () => void;
  toggleFavoriteClient: (gameName: string) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      setAuth: (token, user) => set({ token, user: { ...user, favoriteGames: user.favoriteGames || [] } }),
      logout: () => set({ token: null, user: null }),
      toggleFavoriteClient: (gameName) => set((state) => {
        if (!state.user) return state;
        const favs = state.user.favoriteGames || [];
        const index = favs.indexOf(gameName);
        const newFavs = [...favs];
        if (index > -1) newFavs.splice(index, 1);
        else newFavs.push(gameName);
        return { user: { ...state.user, favoriteGames: newFavs } };
      }),
    }),
    {
      name: 'auth-storage',
    }
  )
);
