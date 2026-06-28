import { create } from 'zustand';
import { supabase } from '../lib/supabase';
import { uploadImages } from '../lib/storage';
import { Stall, StallReport } from '../types';

interface StallState {
  stalls: Stall[];
  reports: StallReport[];
  selectedStall: Stall | null;
  selectedReport: StallReport | null;
  isLoading: boolean;
  fetchOpenStalls: () => Promise<void>;
  fetchReports: () => Promise<void>;
  selectStall: (stall: Stall | null) => void;
  selectReport: (report: StallReport | null) => void;
  toggleOpen: (stallId: string, isOpen: boolean) => Promise<void>;
  submitReport: (params: {
    reporterId: string;
    name: string;
    category: string;
    latitude: number;
    longitude: number;
    address: string;
    description: string;
    imageUris: string[];
  }) => Promise<void>;
}

export const useStallStore = create<StallState>((set, get) => ({
  stalls: [],
  reports: [],
  selectedStall: null,
  selectedReport: null,
  isLoading: false,

  fetchOpenStalls: async () => {
    set({ isLoading: true });
    const { data } = await supabase
      .from('stalls')
      .select(`*, menu_items(*), vendor:profiles(*)`)
      .eq('is_open', true)
      .order('updated_at', { ascending: false });
    set({ stalls: data ?? [], isLoading: false });
  },

  fetchReports: async () => {
    const { data } = await supabase
      .from('stall_reports')
      .select(`*, reporter:profiles(id, nickname)`)
      .eq('status', 'pending')
      .order('created_at', { ascending: false });
    set({ reports: data ?? [] });
  },

  selectStall: (stall) => set({ selectedStall: stall, selectedReport: null }),
  selectReport: (report) => set({ selectedReport: report, selectedStall: null }),

  toggleOpen: async (stallId, isOpen) => {
    await supabase
      .from('stalls')
      .update({ is_open: isOpen, updated_at: new Date().toISOString() })
      .eq('id', stallId);
    set({
      stalls: get().stalls.map((s) =>
        s.id === stallId ? { ...s, is_open: isOpen } : s
      ),
    });
  },

  submitReport: async ({ reporterId, name, category, latitude, longitude, address, description, imageUris }) => {
    const imageUrls = imageUris.length > 0
      ? await uploadImages('report-images', reporterId, imageUris)
      : [];

    const { data, error } = await supabase
      .from('stall_reports')
      .insert({ reporter_id: reporterId, name, category, latitude, longitude, address, description, image_urls: imageUrls })
      .select(`*, reporter:profiles(id, nickname)`)
      .single();

    if (error) throw error;
    if (data) set({ reports: [data, ...get().reports] });
  },
}));
