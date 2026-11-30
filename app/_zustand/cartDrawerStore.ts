import { create } from "zustand";

/** Open/closed state of the slide-out cart (not persisted). */
type CartDrawerState = { open: boolean; openCart: () => void; closeCart: () => void };

export const useCartDrawer = create<CartDrawerState>()((set) => ({
  open: false,
  openCart: () => set({ open: true }),
  closeCart: () => set({ open: false }),
}));

/** Opens the slide-out cart from anywhere (e.g. right after adding a product). */
export const openCartDrawer = () => useCartDrawer.getState().openCart();
