import { create } from 'zustand';
import { supabase } from '../lib/supabase';
import { uploadImages } from '../lib/storage';
import { Review } from '../types';

interface ReviewState {
  reviews: Review[];
  isLoading: boolean;
  fetchReviews: (stallId: string) => Promise<void>;
  addReview: (params: {
    stallId: string;
    userId: string;
    rating: number;
    content: string;
    imageUris: string[];
  }) => Promise<void>;
  deleteReview: (reviewId: string) => Promise<void>;
}

export const useReviewStore = create<ReviewState>((set, get) => ({
  reviews: [],
  isLoading: false,

  fetchReviews: async (stallId) => {
    set({ isLoading: true });
    const { data } = await supabase
      .from('reviews')
      .select('*, user:profiles(id, nickname)')
      .eq('stall_id', stallId)
      .order('created_at', { ascending: false });
    set({ reviews: data ?? [], isLoading: false });
  },

  addReview: async ({ stallId, userId, rating, content, imageUris }) => {
    const imageUrls = imageUris.length > 0
      ? await uploadImages('review-images', userId, imageUris)
      : [];

    const { data, error } = await supabase
      .from('reviews')
      .insert({ stall_id: stallId, user_id: userId, rating, content, image_urls: imageUrls })
      .select('*, user:profiles(id, nickname)')
      .single();

    if (error) throw error;
    if (data) set({ reviews: [data, ...get().reviews] });
  },

  deleteReview: async (reviewId) => {
    await supabase.from('reviews').delete().eq('id', reviewId);
    set({ reviews: get().reviews.filter((r) => r.id !== reviewId) });
  },
}));
