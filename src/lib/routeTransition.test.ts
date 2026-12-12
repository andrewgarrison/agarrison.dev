import { afterEach, describe, expect, test } from 'bun:test';

import { clearPendingEntry, peekPendingEntry, sectionIndex, sectionPaths, setPendingEntry } from './routeTransition';
import type { Section } from './routeTransition';

afterEach(() => {
  clearPendingEntry();
});

describe('pending entry', () => {
  test('starts empty, as on a full page load', () => {
    expect(peekPendingEntry('home')).toBeNull();
  });

  test('is returned only to the section it was set for', () => {
    setPendingEntry('projects', -1);
    expect(peekPendingEntry('projects')).toEqual({ section: 'projects', direction: -1 });
    expect(peekPendingEntry('about')).toBeNull();
  });

  test('peeking does not consume it, so a re-render sees it again', () => {
    setPendingEntry('about', 1);
    peekPendingEntry('about');
    expect(peekPendingEntry('about')).not.toBeNull();
  });

  test('a later entry replaces the earlier one', () => {
    setPendingEntry('home', 1);
    setPendingEntry('contact', -1);
    expect(peekPendingEntry('home')).toBeNull();
    expect(peekPendingEntry('contact')?.direction).toBe(-1);
  });

  test('clearing removes it', () => {
    setPendingEntry('home', 1);
    clearPendingEntry();
    expect(peekPendingEntry('home')).toBeNull();
  });
});

describe('section tables', () => {
  const sections: Section[] = ['home', 'projects', 'about', 'contact'];

  test('order the sections home, projects, about, contact', () => {
    expect(sections.map((section) => sectionIndex[section])).toEqual([0, 1, 2, 3]);
    expect(Object.keys(sectionIndex).toSorted()).toEqual(sections.toSorted());
  });

  test('give every section a unique path', () => {
    expect(Object.keys(sectionPaths).toSorted()).toEqual(sections.toSorted());
    expect(new Set(Object.values(sectionPaths)).size).toBe(sections.length);
    expect(sectionPaths.home).toBe('/');
  });
});
