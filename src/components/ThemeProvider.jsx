// src/components/ThemeProvider.jsx
"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

const ThemeContext = createContext({
  theme: "light",
  toggle: () => {},
  setTheme: (t) => {},
});

/**
 * Key used in localStorage to persist theme choice.
 * Keep a single constant to avoid magic strings across app.
 */
const STORAGE_KEY = "crypto_checker_theme";

/**
 * ThemeProvider - wraps app and provides theme state + helpers.
 *
 * Behavior:
 *  - On mount: read localStorage. If not present, check OS-level preference.
 *  - Apply "dark" class on document.documentElement when theme === "dark".
 *  - Persist choice to localStorage.
 *
 * Why document.documentElement?
 *  Tailwind's dark mode (class strategy) toggles based on the presence
 *  of the `dark` class on <html> (document.documentElement).
 */
export function ThemeProvider({ children, defaultTheme = null }) {
  const [theme, setThemeState] = useState(() => {
    // initialize lazily (no DOM access on server)
    if (typeof window === "undefined") return "light";
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === "light" || saved === "dark") return saved;
    } catch (e) {
      // ignore localStorage errors (e.g., strict browsers)
    }
    // if no saved preference, optionally use defaultTheme prop
    if (defaultTheme === "light" || defaultTheme === "dark") return defaultTheme;
    // fallback to OS preference
    const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    return prefersDark ? "dark" : "light";
  });

  // helper to update state + persist
  function setTheme(newTheme) {
    setThemeState(newTheme);
    try {
      localStorage.setItem(STORAGE_KEY, newTheme);
    } catch (e) {
      // ignore storage write errors
    }
  }

  // toggle helper
  function toggle() {
    setTheme(theme === "dark" ? "light" : "dark");
  }

  // effect: sync `dark` class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [theme]);

  // effect: listen to system preference change and respect only when user has no saved pref
  useEffect(() => {
    let mql;
    try {
      mql = window.matchMedia("(prefers-color-scheme: dark)");
      const handle = (e) => {
        // only update if user has not explicitly set a theme
        try {
          const saved = localStorage.getItem(STORAGE_KEY);
          if (!saved) {
            setThemeState(e.matches ? "dark" : "light");
          }
        } catch (err) {
          // ignore
        }
      };
      if (mql && mql.addEventListener) {
        mql.addEventListener("change", handle);
      } else if (mql && mql.addListener) {
        // Safari fallback
        mql.addListener(handle);
      }
      return () => {
        if (mql && mql.removeEventListener) {
          mql.removeEventListener("change", handle);
        } else if (mql && mql.removeListener) {
          mql.removeListener(handle);
        }
      };
    } catch (err) {
      // ignore matchMedia errors
    }
  }, []);

  const value = {
    theme,
    toggle,
    setTheme,
  };

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

/**
 * useTheme - small hook to access theme context
 * Usage:
 *   const { theme, toggle, setTheme } = useTheme();
 */
export function useTheme() {
  return useContext(ThemeContext);
}
