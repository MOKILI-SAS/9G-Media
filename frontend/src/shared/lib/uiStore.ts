import { create } from 'zustand'

interface UiState {
  mobileOpen: boolean
  setMobileOpen: (open: boolean) => void
}

export const useUiStore = create<UiState>((set) => ({
  mobileOpen: false,
  setMobileOpen: (open) => set({ mobileOpen: open }),
}))
