'use client';

import { useCallback, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { GlassCard } from '@/components/ui/GlassCard';
import { ProjectMedia } from '@/components/ui/ProjectMedia';
import { ProjectStatus } from '@/components/ui/ProjectStatus';
import { ProjectDefinition } from '@/components/ui/ProjectDefinition';
import type { Project } from '@/data/projects';
import { sectionPaths, setPendingEntry, type Section } from '@/lib/routeTransition';

// A project page sits inside Projects. Going back to the list or home moves
// backward; About and Contact are forward.
const directionTo: Record<Section, 1 | -1> = { home: -1, projects: -1, about: 1, contact: 1 };

const linkLabels: Record<keyof NonNullable<Project['links']>, string> = {
  live: 'Visit site',
  docs: 'Play in the docs',
  github: 'Read the source',
  npm: 'npm',
};

function ProjectLinks({ project }: { project: Project }) {
  const links = Object.entries(project.links ?? {}).filter(([, href]) => href) as [
    keyof typeof linkLabels,
    string,
  ][];
  if (links.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-2">
      {links.map(([kind, href]) => (
        <a
          key={kind}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="glass glass-interactive rounded-full px-4 py-2 text-sm text-white"
        >
          {linkLabels[kind]} <span aria-hidden="true">↗</span>
        </a>
      ))}
    </div>
  );
}

// The case-study page for one project: what it is, a demo, the numbers, and
// the story told as one skill per section.
export function ProjectDetail({ project }: { project: Project }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const leaving = useRef(false);

  // Slide this page out the way the section transitions do, then change route.
  // The section page reads the direction and slides itself in.
  const leaveTo = useCallback(
    (section: Section): boolean => {
      if (leaving.current) return false;
      leaving.current = true;
      const path = sectionPaths[section];
      const root = rootRef.current;
      if (!root || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        router.push(path);
        return true;
      }
      const direction = directionTo[section];
      setPendingEntry(section, direction);
      gsap.to(root, {
        opacity: 0,
        x: -80 * direction,
        duration: 0.35,
        ease: 'power2.in',
        onComplete: () => router.push(path),
      });
      return true;
    },
    [router]
  );

  // The dock calls window.navigateToSection when it exists (see SiteShell).
  // Registering it here gives project pages the same slide out, and warming
  // the section routes keeps the swap after the slide from stalling.
  useEffect(() => {
    for (const path of Object.values(sectionPaths)) router.prefetch(path);
    const globalWindow = window as Window & { navigateToSection?: (section: Section) => boolean };
    globalWindow.navigateToSection = leaveTo;
    return () => {
      if (globalWindow.navigateToSection === leaveTo) delete globalWindow.navigateToSection;
    };
  }, [leaveTo, router]);

  useGSAP(
    () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      gsap.fromTo(
        '.detail-reveal',
        { opacity: 0, y: 24 },
        { opacity: 1, y: 0, duration: 0.6, stagger: 0.08, ease: 'back.out(1.4)', delay: 0.05 }
      );
    },
    { scope: rootRef }
  );

  return (
    <div ref={rootRef} className="h-full overflow-y-auto">
      <article className="max-w-3xl mx-auto px-4 md:px-6 pt-8 md:pt-14 pb-36 flex flex-col gap-8 md:gap-10">
        <header className="detail-reveal flex flex-col gap-4">
          <Link
            href="/projects"
            onClick={(e) => {
              // Keep new-tab and other modified clicks as plain links.
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
              e.preventDefault();
              leaveTo('projects');
            }}
            className="self-start text-sm text-white/70 hover:text-white transition-colors"
          >
            <span aria-hidden="true">←</span> All projects
          </Link>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-serif text-5xl md:text-6xl font-medium tracking-tight text-white">
              {project.title}
            </h1>
            <ProjectStatus project={project} />
          </div>
          <p className="text-lg md:text-xl text-white/80 leading-relaxed max-w-2xl">
            {project.overview}
          </p>
          <ProjectLinks project={project} />
        </header>

        {/* The lead clip, bled to the article's full width on desktop so the components stay readable. */}
        <figure className="detail-reveal md:-mx-6 flex flex-col gap-3">
          <ProjectMedia project={project} />
          {project.media && (
            <figcaption className="text-sm text-white/65 leading-relaxed px-4 md:px-6">
              {project.media.caption}
              {project.media.captionLink && (
                <>
                  {' '}
                  <a
                    href={project.media.captionLink.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-white underline underline-offset-4 decoration-white/40 hover:decoration-white"
                  >
                    {project.media.captionLink.label}
                  </a>
                  .
                </>
              )}
            </figcaption>
          )}
        </figure>

        {project.definition && (
          <div className="detail-reveal">
            <ProjectDefinition definition={project.definition} variant="detail" />
          </div>
        )}

        <p className="detail-reveal text-base md:text-lg text-white/80 leading-relaxed">
          {project.description}
        </p>

        {project.highlights && project.highlights.length > 0 && (
          <dl className="detail-reveal grid grid-cols-2 md:grid-cols-4 gap-3">
            {project.highlights.map((highlight) => (
              <GlassCard key={highlight.label} className="p-4 flex flex-col-reverse gap-1">
                <dt className="text-xs md:text-sm text-white/60 leading-snug">{highlight.label}</dt>
                <dd className="font-serif text-3xl md:text-4xl text-white">{highlight.value}</dd>
              </GlassCard>
            ))}
          </dl>
        )}

        {project.story?.map((part) => (
          <GlassCard key={part.heading} as="section" className="detail-reveal p-6 md:p-8">
            <p className="text-xs uppercase tracking-[0.18em] text-white/55 mb-2">{part.skill}</p>
            <h2 className="font-serif text-2xl md:text-3xl text-white mb-3">{part.heading}</h2>
            <p className="text-white/75 leading-relaxed">{part.body}</p>
          </GlassCard>
        ))}

        {project.links && (
          <footer className="detail-reveal flex flex-col items-start gap-3">
            <p className="text-white/70">Want to poke at it?</p>
            <ProjectLinks project={project} />
          </footer>
        )}
      </article>
    </div>
  );
}
