# agarrison.dev

Hey, I'm Andrew Garrison, a senior frontend engineer at Circle in San Francisco. I build interfaces for a living, and these days that means directing a small army of coding agents. This repo is my corner of the internet: a portfolio that's meant to feel good to poke at, not just read.

**[agarrison.dev](https://agarrison.dev)** · [GitHub](https://github.com/andrewgarrison) · [LinkedIn](https://www.linkedin.com/in/andrewtategarrison)

## About me

I care about the small stuff: how a button feels under your thumb, how a page moves when you leave it, whether it still works from a keyboard or a screen reader. Most of my career has been spent on product frontends in fintech and e-commerce, and lately a lot of it has been spent figuring out how to build well alongside AI agents.

Outside of work I recently ran my first marathon (the California International Marathon), and I'm getting married in San Francisco in September 2027. I live here with my fiancée Hannah and our cat Ginger.

### Experience

| When           | Role                         | Where                           |
| -------------- | ---------------------------- | ------------------------------- |
| 2023 – Present | Senior Frontend Engineer     | Circle                          |
| 2021 – 2023    | Frontend Engineer            | Gemini                          |
| 2019 – 2021    | Frontend Engineer            | Spreetail                       |
| 2015 – 2019    | Frontend Development Intern  | Gallup                          |
| 2017 – 2020    | BBA, Marketing Management    | University of Nebraska at Omaha |

### What I work with

TypeScript, React, Next.js, GSAP, XState, Zustand, WebGL, web accessibility, and agentic coding with Claude Code and multi-agent workflows.

## How this site is built

The whole site is a single page that behaves like a little app. Four sections (home, projects, about, contact) slide in and out instead of loading, while the URL keeps up so every section is still shareable.

**The jelly dock.** The navigation indicator at the bottom is a soft-body blob, not a CSS transition. It's a ring of particles on springs, simulated in a small physics engine and drawn with WebGL2 (with a Canvas 2D fallback). Press a dock item and the blob's leading edge tugs toward it in anticipation; let go and it springs over, sloshes, squashes against the walls of the dock and wobbles to rest. At idle it breathes and leans a little toward your cursor. That dock eventually grew into [Agar](https://github.com/andrewgarrison/agar), a jelly-surfaced React component library, which is the main project on the site.

**Motion with intent.** Every transition is GSAP. Navigation is direction-aware: going right slides content left, and the farther you jump, the bigger the bounce. Headings animate in letter by letter, content staggers in the direction you're travelling, and the cloud background drifts in parallax behind it all. Clicks come with subtle sound for a bit of tactile feedback.

**Glass, light and dark.** The UI is a glass morphism system built on CSS variables and Tailwind CSS 4: frosted cards over a sky-blue gradient, with a theme toggle that switches everything, including the project videos, between light and dark.

**Accessible by default.** Animation is decoration, never the only signal. The jelly respects reduced-motion preferences and is hidden from assistive tech, and navigation is plain, semantic HTML underneath.

### Stack

- **Framework:** Next.js 16 (App Router), React 19, TypeScript 7
- **Styling:** Tailwind CSS 4, custom glass morphism system, Playfair Display and Libre Franklin
- **Motion:** GSAP, plus a hand-written spring-physics engine rendering in WebGL2
- **Audio:** use-sound
- **Tooling:** Bun for installs, scripts, linting, formatting, type checking and tests; git hooks via hk
- **CI:** GitHub Actions running format, lint, types, unit tests and a production build on every PR, each on a one-minute budget

## Say hi

Not looking for a new role, but I'm always up for interesting ideas, and coffee if you're in SF. The best way to reach me is through the [contact page](https://agarrison.dev/contact).
