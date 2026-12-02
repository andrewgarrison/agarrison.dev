export interface ProjectClip {
  /** Silent, looping MP4, e.g. /projects/agar/agar-hero-light.mp4. */
  video: string;
  /** Still frame shown until the clip plays, and instead of it under reduced motion. */
  poster: string;
}

export interface ProjectMedia {
  /** One clip per site theme; the one shown follows the theme toggle. */
  light: ProjectClip;
  dark: ProjectClip;
  /** Intrinsic size, so the page reserves the box before the video loads. */
  width: number;
  height: number;
  /**
   * Corner radius baked into the recording, as px at a given width. The video
   * is clipped to the same radius at any size, so the baked corners never
   * show as wedges against the page.
   */
  radius?: { px: number; atWidth: number };
  /** What the clip shows, as the visible caption on the detail page. */
  caption: string;
  /** Where to try it live, linked at the end of the caption. */
  captionLink?: { label: string; href: string };
}

export interface ProjectHighlight {
  value: string;
  label: string;
}

/** A dictionary-style entry for a project whose name is a real word. */
export interface ProjectDefinition {
  term: string;
  pronunciation?: string;
  partOfSpeech?: string;
  meaning: string;
  /** How the meaning connects to the project. Shown on the detail page. */
  connection?: string;
  /** A light aside, shown last on the detail page. */
  aside?: string;
}

export interface ProjectStory {
  heading: string;
  /** The skill this part of the story shows, shown as a small label. */
  skill: string;
  body: string;
}

export interface Project {
  id: string;
  slug: string;
  title: string;
  overview: string;
  description: string;
  date: string;
  tags: string[];
  featured: boolean;
  status: 'in-progress' | 'shipped';
  /** Short progress note next to the status, e.g. "3 of ~16 components". */
  statusNote?: string;
  definition?: ProjectDefinition;
  media?: ProjectMedia;
  highlights?: ProjectHighlight[];
  story?: ProjectStory[];
  links?: {
    live?: string;
    github?: string;
    docs?: string;
    npm?: string;
  };
}

export const projects: Project[] = [
  {
    id: 'agar',
    slug: 'agar',
    title: 'Agar',
    overview:
      'Accessible React components with soft-body surfaces that squash, stretch and settle on real spring physics.',
    description:
      'Agar is a design system and component library. Its signature is jelly: WebGL2 surfaces drawn behind accessible components, moving on a small physics engine I wrote for it. This site is its first consumer. The dock at the bottom of the page is the same jelly.',
    definition: {
      term: 'agar',
      pronunciation: 'AY-gar',
      partOfSpeech: 'noun',
      meaning: 'A gelatin made from seaweed. It is what makes a jelly set.',
      connection:
        'That is the job here too. Underneath every wobble is a component that holds its shape: keyboard support, focus, ARIA and a fallback for when there is no WebGL. The jelly is only the surface.',
      aside: 'And yes, it’s also the start of A. Garrison. That just made the name even more fun 😄',
    },
    date: '2026-11',
    tags: ['React', 'TypeScript', 'WebGL2', 'Accessibility', 'Design Systems'],
    featured: true,
    status: 'in-progress',
    statusNote: '3 of ~16 components',
    media: {
      light: { video: '/projects/agar/agar-hero-light.mp4', poster: '/projects/agar/agar-hero-light.jpg' },
      dark: { video: '/projects/agar/agar-hero-dark.mp4', poster: '/projects/agar/agar-hero-dark.jpg' },
      width: 1920,
      height: 1000,
      radius: { px: 20, atWidth: 960 },
      caption:
        'Agar’s components in a settings window (a switch, a checkbox, radios, a button and tabs), each drawn as jelly that squishes and settles under the cursor.',
      captionLink: { label: 'Try them live in the docs', href: 'https://agar-docs.vercel.app' },
    },
    highlights: [
      { value: '56', label: 'surface particles in every jelly body' },
      { value: '1', label: 'WebGL context shared by the whole page' },
      { value: '0.13 ms', label: 'frame cost of this site’s dock' },
      { value: '3', label: 'browser engines tested with axe in CI' },
    ],
    story: [
      {
        heading: 'Behaviour and looks, kept apart',
        skill: 'Architecture and API design',
        body: 'Keyboard, focus, dismissal and ARIA come from UI SDK. Agar styles its parts through their data attributes and drives the jelly from the same state. A jelly only reads that state and never changes it, so the physics can’t break how a component behaves.',
      },
      {
        heading: 'Real physics, not tweens',
        skill: 'Graphics and simulation',
        body: 'Four edge springs chase a target shape, and the leading edge moves first so the body stretches before it catches up. A ring of 56 particles sits on those edges, each with its own spring, plus pressure that keeps the area constant: it thins when stretched and fattens when squashed. A fixed 1/240 s step makes it feel the same at 60 Hz and 120 Hz.',
      },
      {
        heading: 'One context for the whole page',
        skill: 'Performance',
        body: 'Browsers allow about 16 live WebGL contexts per page, so no component gets its own. One shared renderer draws every surface offscreen and copies the pixels into each component’s own 2D canvas. One animation loop skips surfaces that are off screen and stops when the tab is hidden or everything has settled. A Canvas 2D fallback and context-loss recovery cover the rest.',
      },
      {
        heading: 'Decoration never carries meaning',
        skill: 'Accessibility',
        body: 'The jelly is hidden from assistive technology and never the only sign of state. Every component ships with a keyboard test, an axe check, a reduced-motion check and a no-WebGL fallback, aiming for WCAG 2.2 AA.',
      },
      {
        heading: 'Built like a real package',
        skill: 'Engineering practice',
        body: 'A Bun monorepo with a framework-free core and a React layer, in strict TypeScript. Playwright and axe run in Chromium, Firefox and WebKit, with visual regression snapshots in CI. Bundle size budgets, changesets for releases, and pre-push hooks that run the same checks as CI.',
      },
      {
        heading: 'What’s next',
        skill: 'Product judgement',
        body: 'The hard components: Combobox, date picker and data table. Then design tokens synced with Figma, right-to-left support, and rebuilding this site on Agar, starting with the dock.',
      },
    ],
    links: {
      docs: 'https://agar-docs.vercel.app',
      github: 'https://github.com/andrewgarrison/agar',
    },
  },
];

export const getFeaturedProjects = (): Project[] => {
  return projects.filter((project) => project.featured);
};

export const getProjectBySlug = (slug: string): Project | undefined => {
  return projects.find((project) => project.slug === slug);
};
