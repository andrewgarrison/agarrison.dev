'use client';

import { gsap } from 'gsap';
import { useCallback, useRef } from 'react';
import { useSound } from 'use-sound';

import { useTheme } from '@/context/ThemeContext';

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [playClickDown] = useSound('/audio/dock_click-down.mp3', { volume: 0.6 });
  const [playClickUp] = useSound('/audio/dock_click-up.mp3', { volume: 0.6 });

  const handleClick = useCallback(
    (e: React.MouseEvent) => {
      // Keyboard activation has no press, so it only gets the release sound.
      if (e.detail === 0) {
        playClickUp();
      }

      const newTheme = resolvedTheme === 'light' ? 'dark' : 'light';

      // Playful bounce on click
      if (buttonRef.current) {
        gsap.fromTo(buttonRef.current, { scale: 0.85 }, { scale: 1, duration: 0.4, ease: 'elastic.out(1, 0.4)' });
      }

      setTheme(newTheme);
    },
    [resolvedTheme, setTheme, playClickUp],
  );

  return (
    <button
      type="button"
      ref={buttonRef}
      onPointerDown={() => {
        playClickDown();
      }}
      onPointerUp={() => {
        playClickUp();
      }}
      onClick={handleClick}
      className="fixed top-5 right-5 z-50 w-9 h-9 rounded-full glass flex items-center justify-center cursor-pointer transition-colors"
      aria-label={`Switch to ${resolvedTheme === 'light' ? 'dark' : 'light'} mode`}
    >
      {resolvedTheme === 'light' ? (
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="text-white"
        >
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
        </svg>
      ) : (
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="text-white"
        >
          <circle cx="12" cy="12" r="5" />
          <line x1="12" y1="1" x2="12" y2="3" />
          <line x1="12" y1="21" x2="12" y2="23" />
          <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
          <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
          <line x1="1" y1="12" x2="3" y2="12" />
          <line x1="21" y1="12" x2="23" y2="12" />
          <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
          <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
        </svg>
      )}
    </button>
  );
}
