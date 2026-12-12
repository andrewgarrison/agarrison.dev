// Hands a slide direction from a page that is leaving (a project page) to the
// section page the router mounts next, so a real route change slides like the
// in-page section transitions instead of swapping in place.
//
// Client-side navigation keeps this module alive, so a module variable is
// enough. A full page load starts with nothing pending and plays the normal
// intro.

// Fired on window when the section changes from outside the dock (a swipe),
// so the dock can move its indicator.
export const SECTION_CHANGE_EVENT = 'sectionchange';

export type Section = 'home' | 'projects' | 'about' | 'contact';

/** 1 = forward (exit left, enter from the right); -1 = backward. */
export type Direction = 1 | -1;

export const sectionIndex: Record<Section, number> = {
  home: 0,
  projects: 1,
  about: 2,
  contact: 3,
};

export const sectionPaths: Record<Section, string> = {
  home: '/',
  projects: '/projects',
  about: '/about',
  contact: '/contact',
};

let pending: { section: Section; direction: Direction } | null = null;

export function setPendingEntry(section: Section, direction: Direction) {
  pending = { section, direction };
}

/** The entry waiting for this section, if any. Safe to call during render. */
export function peekPendingEntry(section: Section) {
  return pending?.section === section ? pending : null;
}

export function clearPendingEntry() {
  pending = null;
}
