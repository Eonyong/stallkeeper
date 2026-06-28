import { create } from 'zustand';
import { supabase } from '../lib/supabase';
import { Favorite } from '../types';

interface FavoriteState {
  favorites: Favorite[];
  favoriteStallIds: Set<string>;
  fetchFavorites: (userId: string) => Promise<void>;
  addFavorite: (userId: string, stallId: string) => Promise<void>;
  removeFavorite: (userId: string, stallId: string) => Promise<void>;
  isFavorite: (stallId: string) => boolean;
}

export const useFavoriteStore = create<FavoriteState>((set, get) => ({
  favorites: [],
  favoriteStallIds: new Set(),

  fetchFavorites: async (userId) => {
    const { data } = await supabase
      .from('favorites')
      .select(`*, stall:stalls(*, menu_items(*))`)
      .eq('user_id', userId);
    const ids = new Set((data ?? []).map((f: Favorite) => f.stall_id));
    set({ favorites: data ?? [], favoriteStallIds: ids });
  },

  addFavorite: async (userId, stallId) => {
    const { data } = await supabase
      .from('favorites')
      .insert({ user_id: userId, stall_id: stallId })
      .select()
      .single();
    if (data) {
      const ids = new Set(get().favoriteStallIds);
      ids.add(stallId);
      set({ favorites: [...get().favorites, data], favoriteStallIds: ids });
    }
  },

  removeFavorite: async (userId, stallId) => {
    await supabase
      .from('favorites')
      .delete()
      .eq('user_id', userId)
      .eq('stall_id', stallId);
    const ids = new Set(get().favoriteStallIds);
    ids.delete(stallId);
    set({
      favorites: get().favorites.filter((f) => f.stall_id !== stallId),
      favoriteStallIds: ids,
    });
  },

  isFavorite: (stallId) => get().favoriteStallIds.has(stallId),
}));
