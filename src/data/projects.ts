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
  /** Short progress note next to the status, e.g. "6 components built". */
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
      'React components with a jelly surface. Poke one and it squishes, wobbles and settles on real spring physics, over a control that works for everyone.',
    description:
      'Agar is a design system with a soft centre. At rest its controls look like clear glass. Touch one and it turns to gelatin: it sinks under your press, stretches as it moves and wobbles back into shape. Nothing is pre-animated. Every jelly runs on a small physics engine I wrote and draws with WebGL2. The jelly dock at the bottom of this page is where it all started.',
    definition: {
      term: 'agar',
      pronunciation: 'AY-gar',
      partOfSpeech: 'noun',
      meaning: 'Seaweed’s answer to gelatin. It’s what makes a jelly set.',
      connection:
        'It does the same job here. Under every wobble is a component that holds its shape: it works from the keyboard, tells assistive tech what it is, and keeps working with no WebGL at all. The jelly is the fun part on top.',
      aside: 'Say it slowly: A. Garrison. I couldn’t not. 😄',
    },
    date: '2026-11',
    tags: ['React', 'TypeScript', 'WebGL2', 'Accessibility', 'Design Systems'],
    featured: true,
    status: 'in-progress',
    statusNote: '6 components so far',
    media: {
      light: { video: '/projects/agar/agar-hero-light.mp4', poster: '/projects/agar/agar-hero-light.jpg' },
      dark: { video: '/projects/agar/agar-hero-dark.mp4', poster: '/projects/agar/agar-hero-dark.jpg' },
      width: 1920,
      height: 1000,
      radius: { px: 20, atWidth: 960 },
      caption: 'A switch, a checkbox, radios, a button and tabs, each one squishing and settling under the cursor.',
      captionLink: { label: 'Go poke them yourself', href: 'https://agar-docs.vercel.app' },
    },
    story: [
      {
        heading: 'The jelly can look, but it can’t touch',
        skill: 'Architecture and API design',
        body: 'Every component has two layers. Underneath, UI SDK handles behaviour: the keyboard, focus, closing popups and ARIA. On top, Agar handles the look and the motion. The jelly reacts to a component’s state but never changes it, so no amount of wobble can break how a control works.',
      },
      {
        heading: 'Physics, not keyframes',
        skill: 'Graphics and simulation',
        body: 'Each jelly is a ring of 56 particles, each on its own spring, chasing a shape held by four edge springs. When it moves, the front edge leaps first and the back edge follows a beat later, so it stretches. Pressure keeps its volume constant: stretch it and it thins, squash it and it bulges. The physics steps 240 times a second, so it feels the same on a 60 Hz laptop and a 120 Hz phone.',
      },
      {
        heading: 'Fast enough to forget about',
        skill: 'Performance',
        body: 'All that physics costs less than you’d think: this site’s dock draws in 0.13 ms, about 1% of a 60 fps frame. Every jelly on the page shares one WebGL context and one animation loop. Anything off screen is skipped, and everything stops when the tab is hidden or the jelly has settled. No WebGL? Canvas 2D takes over.',
      },
      {
        heading: 'Pure decoration, on purpose',
        skill: 'Accessibility',
        body: 'Screen readers never see the jelly, and it’s never the only sign of what a control is doing. Turn on reduced motion and it glides instead of bouncing. Every component is tested from the keyboard, checked with axe in Chromium, Firefox and WebKit on every pull request, and still works with no WebGL, aiming for WCAG 2.2 AA.',
      },
      {
        heading: 'Built to ship, not just to demo',
        skill: 'Engineering practice',
        body: 'A Bun monorepo: a framework-free physics core with a React layer on top, in strict TypeScript. Every pull request runs Playwright and axe in Chromium, Firefox and WebKit, compares visual snapshots and checks bundle-size budgets. Changesets handles releases.',
      },
      {
        heading: 'What’s next',
        skill: 'Product judgement',
        body: 'More components, and more polish on the ones already built, until every one feels as good to use as it looks. Then it ships on npm, so anyone can add jelly to their app with one install.',
      },
    ],
    links: {
      docs: 'https://agar-docs.vercel.app',
      github: 'https://github.com/andrewgarrison/agar',
    },
  },
  {
    id: 'finance-hub',
    slug: 'finance-hub',
    title: 'Finance Hub',
    overview:
      'A desktop app for your money. Open it with your morning coffee and see your net worth, what moved today and what your own investing rules say to do next.',
    description:
      'Most people avoid looking at their finances because it’s tedious and a little scary. Finance Hub tries to make it the opposite. One number up top, every account’s move today underneath, and a short list of next steps drawn from rules you write: a target weight for each holding, a dip worth buying on your watchlist, an emergency fund that’s running low. If you already have a system, it holds you to it. If you don’t, the starter rules are a gentle way to get one. It’s open source, and your data never leaves your computer.',
    date: '2026-12',
    tags: ['Electron', 'React', 'TypeScript', 'Bun', 'Desktop'],
    featured: true,
    status: 'in-progress',
    statusNote: 'Dashboard and rules engine working',
    story: [
      {
        heading: 'A website that lives on your desktop',
        skill: 'Desktop app architecture',
        body: 'Finance Hub is an Electron app: a React window on top of a Node process. The window can’t touch the disk or the network. It asks the main process through a small typed bridge, and the main process checks everything it receives before saving it. That split keeps a bug in the UI from ever corrupting your data file.',
      },
      {
        heading: 'Your rules, not mine',
        skill: 'Product design',
        body: 'The suggestions aren’t advice. They’re your own rules, checked against live prices. Each rule is a small pure function that returns what it found, so adding a new kind of rule takes one function and one test, and the dashboard explains every flag in plain numbers: how far off target, how many dollars, about how many shares.',
      },
      {
        heading: 'Private by default',
        skill: 'Privacy and security',
        body: 'There’s no account and no server. Everything is stored in one file on your own machine, outside the code, so the project can be fully open source without anyone’s numbers ending up in it. The only thing that goes over the network is ticker symbols, to fetch prices.',
      },
      {
        heading: 'CI in under a minute',
        skill: 'Engineering practice',
        body: 'The same toolchain as this site: Bun for installs, linting, formatting, type checks and tests, all strict. Git hooks catch problems before a commit lands, and every pull request runs the full check and a production build in parallel jobs, each with a one-minute budget.',
      },
      {
        heading: 'What’s next',
        skill: 'Product judgement',
        body: 'Downloadable installers for Mac and Windows, importing accounts from a broker’s CSV export, and a first run that teaches the starter rules in plain English, so someone who has never thought about their finances can open it and feel excited instead of overwhelmed.',
      },
    ],
    links: {
      github: 'https://github.com/andrewgarrison/finance-hub',
    },
  },
];

export const getFeaturedProjects = (): Project[] => projects.filter((project) => project.featured);

export const getProjectBySlug = (slug: string): Project | undefined =>
  projects.find((project) => project.slug === slug);
