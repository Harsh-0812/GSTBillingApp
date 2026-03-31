import { create } from 'zustand';

interface AppState {
  isPinSet: boolean;
  isUnlocked: boolean;
  businessSetupComplete: boolean;
  setUnlocked: (val: boolean) => void;
  setPinStatus: (val: boolean) => void;
  setBusinessSetup: (val: boolean) => void;
}

export const useStore = create<AppState>((set) => ({
  isPinSet: false, // will load from secure storage
  isUnlocked: false,
  businessSetupComplete: false,
  setUnlocked: (val) => set({ isUnlocked: val }),
  setPinStatus: (val) => set({ isPinSet: val }),
  setBusinessSetup: (val) => set({ businessSetupComplete: val }),
}));
