import React from 'react';
import { FaSun, FaMoon } from 'react-icons/fa';
import './ThemeToggle.css';

export default function ThemeToggle({ theme, setTheme }) {
  const toggle = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    localStorage.setItem('voltguard_theme', next);
    document.documentElement.setAttribute('data-theme', next);
  };

  return (
    <button className="theme-toggle" onClick={toggle} title="Toggle Theme">
      {theme === 'dark' ? <FaSun /> : <FaMoon />}
      <span>{theme === 'dark' ? 'Light' : 'Dark'}</span>
    </button>
  );
}