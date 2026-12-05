'use client';

import { useTheme } from 'next-themes';
import { useEffect, useState } from 'react';

/**
 * Supported theme IDs (8 themes)
 * These correspond to data-theme attribute values and CSS configurations
 */
export const THEMES = [
  'light',
  'dark',
  'system',
  'high-contrast',
  'sepia',
  'blue',
  'green',
  'purple',
] as const;

export type ThemeId = (typeof THEMES)[number];

/**
 * Theme metadata for UI display
 */
export const THEME_METADATA: Record<ThemeId, { label: string; description: string }> = {
  light: { label: 'Açık', description: 'Varsayılan açık tema' },
  dark: { label: 'Koyu', description: 'Varsayılan koyu tema' },
  system: { label: 'Sistem', description: 'İşletim sistemi tercihini takip et' },
  'high-contrast': { label: 'Yüksek Kontrast', description: 'Erişilebilirlik için yüksek kontrast' },
  sepia: { label: 'Sepya', description: 'Göz yormaz okuma modu' },
  blue: { label: 'Mavi', description: 'Mavi tonlarında klinik tema' },
  green: { label: 'Yeşil', description: 'Yeşil tonlarında doğa teması' },
  purple: { label: 'Mor', description: 'Mor tonlarında estetik tema' },
};

/**
 * Check if a theme ID is valid
 */
export function validateTheme(theme: string): theme is ThemeId {
  return THEMES.includes(theme as ThemeId);
}

/**
 * Get all available theme IDs
 */
export function getThemeList(): ThemeId[] {
  return [...THEMES];
}

/**
 * Get theme metadata by ID
 */
export function getThemeMetadata(theme: ThemeId): { label: string; description: string } {
  return THEME_METADATA[theme];
}

/**
 * Client-side hook to get current theme
 * Uses next-themes' useTheme hook
 */
export function useThemeId(): { theme: ThemeId | 'loading'; setTheme: (theme: ThemeId) => void } {
  const { theme, setTheme: nextSetTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return { theme: 'loading', setTheme: () => {} };
  }

  // Return resolved theme (actual applied theme) or theme (user preference)
  const currentTheme = (resolvedTheme || theme) as ThemeId;

  const setTheme = (newTheme: ThemeId) => {
    if (validateTheme(newTheme)) {
      nextSetTheme(newTheme);
    }
  };

  return { theme: currentTheme, setTheme };
}

/**
 * Get current theme from localStorage (client-side only)
 * Returns the stored theme preference or 'system' as default
 */
export function getTheme(): ThemeId {
  if (typeof window === 'undefined') {
    return 'system';
  }

  try {
    const stored = localStorage.getItem('theme');
    if (stored && validateTheme(stored)) {
      return stored;
    }
  } catch {
    // localStorage not available
  }

  return 'system';
}

/**
 * Set theme in localStorage, cookie, and data-theme attribute
 * This is a low-level utility; prefer using useThemeId() hook in components
 */
export function setTheme(theme: ThemeId): void {
  if (!validateTheme(theme)) {
    console.warn(`Invalid theme: ${theme}`);
    return;
  }

  if (typeof window === 'undefined') {
    return;
  }

  try {
    // Update localStorage
    localStorage.setItem('theme', theme);

    // Update cookie (for server-side rendering / middleware)
    document.cookie = `theme=${theme}; path=/; max-age=31536000; SameSite=Lax`;

    // Update data-theme attribute on html element
    const html = document.documentElement;
    if (theme === 'system') {
      // For system, remove the attribute to let CSS media query handle it
      html.removeAttribute('data-theme');
    } else {
      html.setAttribute('data-theme', theme);
    }

    // Dispatch custom event for other components to listen
    window.dispatchEvent(new CustomEvent('theme-change', { detail: { theme } }));
  } catch (error) {
    console.error('Failed to set theme:', error);
  }
}

/**
 * Initialize theme on client-side (call in layout or early component)
 * Reads from localStorage/cookie and applies to document
 * Sets up cross-tab sync via storage event listener
 */
let isThemeInitialized = false;

export function initializeTheme(): void {
  if (typeof window === 'undefined') {
    return;
  }

  // Prevent duplicate initialization
  if (isThemeInitialized) {
    return;
  }
  isThemeInitialized = true;

  const theme = getTheme();
  setTheme(theme);

  // Listen for theme changes from other tabs via storage event
  // The storage event fires on *other* tabs when localStorage changes
  window.addEventListener('storage', (event) => {
    if (event.key === 'theme' && event.newValue !== null && validateTheme(event.newValue)) {
      // Apply the theme from the other tab without triggering another storage event
      applyThemeFromStorage(event.newValue);
    }
  });
}

/**
 * Apply theme from storage event (cross-tab sync)
 * Updates DOM and cookie without writing to localStorage again
 * to avoid triggering another storage event
 */
function applyThemeFromStorage(theme: ThemeId): void {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    // Update cookie (for server-side rendering / middleware)
    document.cookie = `theme=${theme}; path=/; max-age=31536000; SameSite=Lax`;

    // Update data-theme attribute on html element
    const html = document.documentElement;
    if (theme === 'system') {
      html.removeAttribute('data-theme');
    } else {
      html.setAttribute('data-theme', theme);
    }

    // Dispatch custom event for other components to listen
    window.dispatchEvent(new CustomEvent('theme-change', { detail: { theme } }));
  } catch (error) {
    console.error('Failed to apply theme from storage:', error);
  }
}

/**
 * Cookie utilities for server-side theme reading
 */
export const themeCookie = {
  name: 'theme',
  options: {
    path: '/',
    maxAge: 60 * 60 * 24 * 365, // 1 year
    sameSite: 'lax' as const,
  },
};

/**
 * Parse theme from cookie string (for middleware/server components)
 */
export function parseThemeFromCookie(cookieHeader: string | undefined): ThemeId {
  if (!cookieHeader) return 'system';

  const match = cookieHeader.match(new RegExp(`${themeCookie.name}=([^;]+)`));
  if (match && validateTheme(match[1])) {
    return match[1];
  }
  return 'system';
}

/**
 * Serialize theme for cookie (for middleware/server components)
 */
export function serializeThemeCookie(theme: ThemeId): string {
  const { name, options } = themeCookie;
  const parts = [`${name}=${theme}`];
  if (options.maxAge) parts.push(`Max-Age=${options.maxAge}`);
  if (options.path) parts.push(`Path=${options.path}`);
  if (options.sameSite) parts.push(`SameSite=${options.sameSite}`);
  return parts.join('; ');
}