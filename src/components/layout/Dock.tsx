'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useSound } from 'use-sound';

import { useTheme } from '@/context/ThemeContext';
import { SECTION_CHANGE_EVENT } from '@/lib/routeTransition';

import { JELLY_PALETTES, JellyBlob } from './jelly/JellyBlob';
import type { Pill } from './jelly/JellyBlob';

type Section = 'home' | 'projects' | 'about' | 'contact';

const navItems: { section: Section; label: string; path: string }[] = [
  { section: 'home', label: 'Home', path: '/' },
  { section: 'projects', label: 'Projects', path: '/projects' },
  { section: 'about', label: 'About', path: '/about' },
  { section: 'contact', label: 'Contact', path: '/contact' },
];

// Gap between the blob and the button's top and bottom edges.
const BLOB_INSET_Y = 3;
// How far the canvas reaches past the dock, so wobbles and the shadow aren't clipped.
const CANVAS_MARGIN = 12;

// Pages under a section (e.g. /projects/agar) sit under that section's item.
const sectionForPath = (path: string) =>
  navItems.find((item) => item.path === path)?.section ??
  navItems.find((item) => item.path !== '/' && path.startsWith(`${item.path}/`))?.section;

const pathFor = (section: Section) => navItems.find((item) => item.section === section)?.path;

export function Dock() {
  // Each section is a real route, so the initial path comes from Next. It is the
  // same on the server and the client, which keeps hydration consistent on a
  // direct load of /about etc. After that, in-app navigation uses pushState and
  // popstate, which update activePath below.
  const initialPath = usePathname();
  const router = useRouter();
  const [activePath, setActivePath] = useState<string>(initialPath);
  const activePathRef = useRef(activePath);
  useEffect(() => {
    activePathRef.current = activePath;
  }, [activePath]);

  const { resolvedTheme } = useTheme();
  const [playClickDown] = useSound('/audio/dock_press-down.m4a', { volume: 0.3 });
  const [playClickUp] = useSound('/audio/dock_press-up-2.m4a', { volume: 0.3 });

  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const jellyRef = useRef<JellyBlob | null>(null);
  // The item under the finger while pressed.
  const pressed = useRef<Section | null>(null);

  const itemRefs = useRef<Record<Section, HTMLButtonElement | null>>({
    home: null,
    projects: null,
    about: null,
    contact: null,
  });

  // The blob's rest shape for an item, in dock coordinates.
  const pillFor = useCallback((section: Section): Pill | null => {
    const el = itemRefs.current[section];
    if (!el) {
      return null;
    }
    return {
      left: el.offsetLeft,
      right: el.offsetLeft + el.offsetWidth,
      top: el.offsetTop + BLOB_INSET_Y,
      bottom: el.offsetTop + el.offsetHeight - BLOB_INSET_Y,
    };
  }, []);

  // Create the jelly, and keep it sized to the dock.
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) {
      return;
    }

    const jelly = new JellyBlob(canvas);
    jellyRef.current = jelly;

    const layout = () => {
      jelly.resize(container.offsetWidth, container.offsetHeight, CANVAS_MARGIN);
      const first = pillFor(navItems[0].section);
      const lastItem = navItems.at(-1);
      const last = lastItem ? pillFor(lastItem.section) : null;
      if (first && last) {
        jelly.setBounds(first.left - 2, last.right + 2);
      }
      const section = sectionForPath(activePathRef.current);
      const pill = section ? pillFor(section) : null;
      if (pill) {
        jelly.place(pill);
      }
    };
    layout();
    const observer = new ResizeObserver(layout);
    observer.observe(container);

    const onVisibility = () => {
      jelly.setVisible(document.visibilityState === 'visible');
    };
    document.addEventListener('visibilitychange', onVisibility);

    // Handy for tuning the feel from devtools: window.__jelly.params
    (window as Window & { __jelly?: JellyBlob }).__jelly = jelly;

    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      jelly.destroy();
      jellyRef.current = null;
      delete (window as Window & { __jelly?: JellyBlob }).__jelly;
    };
  }, [pillFor]);

  useEffect(() => {
    jellyRef.current?.setPalette(JELLY_PALETTES[resolvedTheme]);
  }, [resolvedTheme]);

  // Follow route changes made outside the dock, like a project card link or the
  // project page's "All projects" link.
  useEffect(() => {
    if (initialPath === activePathRef.current) {
      return;
    }
    activePathRef.current = initialPath;
    setActivePath(initialPath);
    const section = sectionForPath(initialPath);
    const pill = section ? pillFor(section) : null;
    if (pill) {
      jellyRef.current?.moveTo(pill);
    }
  }, [initialPath, pillFor]);

  // Keep the highlight and blob in sync on browser back/forward.
  useEffect(() => {
    const syncPath = () => {
      const newPath = window.location.pathname;
      activePathRef.current = newPath;
      setActivePath(newPath);
      const section = sectionForPath(newPath);
      const pill = section ? pillFor(section) : null;
      if (pill) {
        jellyRef.current?.moveTo(pill);
      }
    };
    window.addEventListener('popstate', syncPath);
    // Swipes navigate without going through the dock.
    window.addEventListener(SECTION_CHANGE_EVENT, syncPath);
    return () => {
      window.removeEventListener('popstate', syncPath);
      window.removeEventListener(SECTION_CHANGE_EVENT, syncPath);
    };
  }, [pillFor]);

  // Ask the page to navigate. It refuses mid-transition, and then the blob stays.
  const navigate = useCallback(
    (section: Section): boolean => {
      const path = pathFor(section);
      if (path === undefined) {
        return false;
      }
      const globalWindow = window as Window & { navigateToSection?: (section: Section) => boolean };
      if (globalWindow.navigateToSection) {
        if (!globalWindow.navigateToSection(section)) {
          return false;
        }
      } else {
        // Not on the section shell (e.g. a project page), so this is a real route change.
        router.push(path);
      }
      activePathRef.current = path;
      setActivePath(path);
      return true;
    },
    [router],
  );

  // Press: tug toward another item, or squish the active one.
  const handlePress = useCallback(
    (section: Section) => {
      const jelly = jellyRef.current;
      if (!jelly) {
        return;
      }
      pressed.current = section;
      if (pathFor(section) === activePathRef.current) {
        jelly.pressInPlace();
        return;
      }
      const pill = pillFor(section);
      if (pill) {
        jelly.pressToward(pill);
      }
    },
    [pillFor],
  );

  // Release: snap over if released on the pressed item, otherwise spring back.
  const handleRelease = useCallback(
    (section: Section) => {
      const jelly = jellyRef.current;
      const wasPressed = pressed.current;
      pressed.current = null;
      if (!jelly || wasPressed === null) {
        return;
      }

      // On a page under a section, its own item still navigates (back to the list).
      const isOther = pathFor(section) !== activePathRef.current;
      if (wasPressed === section && isOther && navigate(section)) {
        jelly.release(pillFor(section));
      } else {
        jelly.release(null);
      }
    },
    [navigate, pillFor],
  );

  const handleCancel = useCallback(() => {
    if (pressed.current === null) {
      return;
    }
    pressed.current = null;
    jellyRef.current?.release(null);
  }, []);

  // Keyboard activation (Enter/Space) arrives as a click with no pointer press.
  const handleKeyboardClick = useCallback(
    (e: React.MouseEvent, section: Section) => {
      if (e.detail !== 0) {
        return;
      }
      const pill = pillFor(section);
      if (pill && navigate(section)) {
        jellyRef.current?.moveTo(pill);
      }
    },
    [navigate, pillFor],
  );

  const handlePointerMove = useCallback((e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse' || !containerRef.current) {
      return;
    }
    const rect = containerRef.current.getBoundingClientRect();
    jellyRef.current?.setPointer({ x: e.clientX - rect.left, y: e.clientY - rect.top });
  }, []);

  return (
    <nav className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50">
      <div
        ref={containerRef}
        className="dock-container relative"
        onPointerMove={handlePointerMove}
        onPointerLeave={() => jellyRef.current?.setPointer(null)}
      >
        <canvas ref={canvasRef} aria-hidden="true" className="absolute pointer-events-none z-0" />

        {navItems.map((item) => {
          const isActive = sectionForPath(activePath) === item.section;

          return (
            <button
              type="button"
              key={item.section}
              ref={(el) => {
                itemRefs.current[item.section] = el;
              }}
              onMouseDown={() => {
                playClickDown();
                handlePress(item.section);
              }}
              onMouseUp={() => {
                playClickUp();
                handleRelease(item.section);
              }}
              onMouseLeave={handleCancel}
              onTouchStart={(e) => {
                e.preventDefault();
                playClickDown();
                handlePress(item.section);
              }}
              onTouchEnd={(e) => {
                e.preventDefault();
                playClickUp();
                handleRelease(item.section);
              }}
              onTouchCancel={handleCancel}
              onClick={(e) => {
                handleKeyboardClick(e, item.section);
              }}
              className={isActive ? 'dock-item dock-item-active' : 'dock-item dock-item-inactive'}
              aria-label={`Navigate to ${item.label}`}
              // 'page' on the item's own page; true on a page under it (e.g. a project).
              aria-current={activePath === item.path ? 'page' : isActive}
            >
              <span className="relative z-10">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
