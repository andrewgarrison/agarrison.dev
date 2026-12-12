import { describe, expect, test } from 'bun:test';

import { getFeaturedProjects, getProjectBySlug, projects } from './projects';

const publicDir = new URL('../../public/', import.meta.url);

const mediaFiles = projects.flatMap(({ media }) =>
  media ? [media.light.video, media.light.poster, media.dark.video, media.dark.poster] : [],
);

const externalUrls = projects
  .flatMap(({ links, media }) => [...Object.values(links ?? {}), media?.captionLink?.href])
  .filter((url): url is string => url !== undefined);

describe('projects data', () => {
  test('ids and slugs are unique', () => {
    expect(new Set(projects.map((project) => project.id)).size).toBe(projects.length);
    expect(new Set(projects.map((project) => project.slug)).size).toBe(projects.length);
  });

  test.each(projects.map((project) => project.slug))('slug %s is URL-safe', (slug) => {
    expect(slug).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/u);
  });

  test.each(projects.map((project) => project.date))('date %s is YYYY-MM', (date) => {
    expect(date).toMatch(/^\d{4}-(?:0[1-9]|1[0-2])$/u);
  });

  test.each(mediaFiles)('%s exists in public/', async (file) => {
    expect(file.startsWith('/')).toBe(true);
    expect(await Bun.file(new URL(`.${file}`, publicDir)).exists()).toBe(true);
  });

  test.each(externalUrls)('%s is an https URL', (url) => {
    expect(new URL(url).protocol).toBe('https:');
  });
});

describe('lookups', () => {
  test.each(projects)('getProjectBySlug finds $slug', (project) => {
    expect(getProjectBySlug(project.slug)).toBe(project);
  });

  test('getProjectBySlug misses unknown slugs', () => {
    expect(getProjectBySlug('no-such-project')).toBeUndefined();
  });

  test('getFeaturedProjects returns only featured projects, in order', () => {
    expect(getFeaturedProjects()).toEqual(projects.filter((project) => project.featured));
  });
});
