import { create } from 'zustand';

interface PickedLocation {
  latitude: number;
  longitude: number;
  address: string;
}

interface LocationPickerState {
  result: PickedLocation | null;
  setResult: (loc: PickedLocation | null) => void;
}

export const useLocationPickerStore = create<LocationPickerState>((set) => ({
  result: null,
  setResult: (result) => set({ result }),
}));
