import React, { createContext, useContext, useState, useEffect } from 'react';

interface ThemeContextType {
  isDark: boolean;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType>({ isDark: true, toggleTheme: () => {} });

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [isDark, setIsDark] = useState(true);

  useEffect(() => {
    const saved = localStorage.getItem('ems-theme');
    if (saved) setIsDark(saved === 'dark');
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
      root.style.setProperty('--bg-primary', '#0B1220');
      root.style.setProperty('--bg-panel', '#111827');
      root.style.setProperty('--text-primary', '#F8FAFC');
    } else {
      root.classList.remove('dark');
      root.style.setProperty('--bg-primary', '#F1F5F9');
      root.style.setProperty('--bg-panel', '#E2E8F0');
      root.style.setProperty('--text-primary', '#0F172A');
    }
    localStorage.setItem('ems-theme', isDark ? 'dark' : 'light');
  }, [isDark]);

  const toggleTheme = () => setIsDark(prev => !prev);

  return (
    <ThemeContext.Provider value={{ isDark, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
