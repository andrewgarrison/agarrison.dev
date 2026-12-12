'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useSyncExternalStore } from 'react';
import type { ReactNode } from 'react';

type Theme = 'light' | 'dark' | 'system';
type ResolvedTheme = 'light' | 'dark';

interface ThemeContextValue {
  theme: Theme;
  resolvedTheme: ResolvedTheme;
  setTheme: (theme: Theme) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

const THEMES: ReadonlySet<string> = new Set<Theme>(['light', 'dark', 'system']);
const DARK_QUERY = '(prefers-color-scheme: dark)';

// --- Saved theme (localStorage), read as an external store ---
const themeListeners = new Set<() => void>();

function isTheme(value: string): value is Theme {
  return THEMES.has(value);
}

function resolve(theme: Theme, systemDark: boolean): ResolvedTheme {
  if (theme !== 'system') {
    return theme;
  }
  return systemDark ? 'dark' : 'light';
}

function readStoredTheme(): Theme {
  try {
    const stored = localStorage.getItem('theme');
    return stored !== null && isTheme(stored) ? stored : 'system';
  } catch {
    return 'system';
  }
}

function subscribeTheme(listener: () => void) {
  themeListeners.add(listener);
  // Keep tabs in sync when the theme changes in another tab.
  const onStorage = (e: StorageEvent) => {
    if (e.key === 'theme') {
      listener();
    }
  };
  window.addEventListener('storage', onStorage);
  return () => {
    themeListeners.delete(listener);
    window.removeEventListener('storage', onStorage);
  };
}

// --- System colour scheme (matchMedia), read as an external store ---
function subscribeSystemDark(listener: () => void) {
  const mq = window.matchMedia(DARK_QUERY);
  mq.addEventListener('change', listener);
  return () => {
    mq.removeEventListener('change', listener);
  };
}

const getSystemDark = () => window.matchMedia(DARK_QUERY).matches;

let activeTransition: ViewTransition | null = null;

async function endThemeSwitch(transition: ViewTransition, root: HTMLElement) {
  try {
    await transition.finished;
  } finally {
    if (activeTransition === transition) {
      root.classList.remove('theme-switching');
    }
  }
}

function applyThemeClass(resolved: ResolvedTheme) {
  document.documentElement.classList.toggle('dark', resolved === 'dark');
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  // Server snapshots match the first client render ('system' / light);
  // React then re-renders with the real values after hydration.
  const theme = useSyncExternalStore(subscribeTheme, readStoredTheme, (): Theme => 'system');
  const systemDark = useSyncExternalStore(subscribeSystemDark, getSystemDark, () => false);
  const resolvedTheme = resolve(theme, systemDark);

  // Keep the <html> class in step, e.g. when the system preference changes.
  useEffect(() => {
    applyThemeClass(resolvedTheme);
  }, [resolvedTheme]);

  const setTheme = useCallback((newTheme: Theme) => {
    const resolved = resolve(newTheme, getSystemDark());

    const apply = () => {
      try {
        localStorage.setItem('theme', newTheme);
      } catch {
        // Storage can be off (private mode, blocked cookies); the theme still applies for this visit.
      }
      applyThemeClass(resolved);
      for (const listener of themeListeners) {
        listener();
      }
    };

    // Use View Transition API for smooth crossfade if available. The
    // background's own CSS fade is paused meanwhile so only one crossfade runs.
    // The DOM types say it's always there; older browsers disagree.
    if ('startViewTransition' in document) {
      const root = document.documentElement;
      root.classList.add('theme-switching');
      const transition = document.startViewTransition(apply);
      activeTransition = transition;
      void endThemeSwitch(transition, root);
    } else {
      apply();
    }
  }, []);

  const value = useMemo(() => ({ theme, resolvedTheme, setTheme }), [theme, resolvedTheme, setTheme]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return ctx;
}
