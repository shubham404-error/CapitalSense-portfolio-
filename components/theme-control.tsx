'use client';

import { Moon, Sun } from 'lucide-react';
import { useEffect, useState } from 'react';

type Theme = 'light' | 'dark' | 'system';

export default function ThemeControl() {
  const [theme, setTheme] = useState<Theme>('system');

  useEffect(() => {
    const saved = localStorage.getItem('stride-theme');
    const selected: Theme = saved === 'light' || saved === 'dark' ? saved : 'system';
    setTheme(selected);
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const update = () => {
      document.documentElement.dataset.theme = selected === 'system' ? (media.matches ? 'dark' : 'light') : selected;
    };
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, [theme]);

  const next: Theme = theme === 'system' ? 'light' : theme === 'light' ? 'dark' : 'system';
  return (
    <button
      type="button"
      className="stride-theme-control icon-btn"
      aria-label={`Appearance: ${theme}. Change to ${next}`}
      title={`Appearance: ${theme}`}
      onClick={() => { localStorage.setItem('stride-theme', next); setTheme(next); }}
    >
      {theme === 'dark' ? <Moon size={20} aria-hidden="true" /> : <Sun size={20} aria-hidden="true" />}
    </button>
  );
}
