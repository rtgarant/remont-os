import { create } from 'zustand';
import type { ToastInput, ToastItem } from '../types';

interface ToastState {
  toasts: ToastItem[];
  pushToast: (toast: ToastInput) => void;
  dismissToast: (id: string) => void;
}

let toastCounter = 0;

export const useToastStore = create<ToastState>((set, get) => ({
  toasts: [],
  pushToast: (toast) => {
    const id = `toast-${Date.now()}-${toastCounter++}`;
    set((state) => ({ toasts: [...state.toasts.slice(-2), { ...toast, id }] }));
    const duration = toast.variant === 'error' ? 6000 : 4600;
    window.setTimeout(() => get().dismissToast(id), duration);
  },
  dismissToast: (id) =>
    set((state) => ({ toasts: state.toasts.filter((toast) => toast.id !== id) })),
}));
