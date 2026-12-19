import { create } from 'zustand';

type Theme = 'light' | 'dark';

function initial(): Theme {
  return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
}

export const useTheme = create<{ theme: Theme; toggle: () => void }>((set, get) => ({
  theme: typeof document === 'undefined' ? 'light' : initial(),
  toggle: () => {
    const next: Theme = get().theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', next === 'dark' ? '#1A1612' : '#FBF8F3');
    try {
      localStorage.setItem('tk-theme', next);
    } catch {
      /* storage unavailable */
    }
    set({ theme: next });
  },
}));
