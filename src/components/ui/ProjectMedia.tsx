'use client';

import { useEffect, useRef } from 'react';
import type { Project, ProjectClip } from '@/data/projects';

interface ClipProps {
  readonly clip: ProjectClip;
  readonly width: number;
  readonly height: number;
  readonly className?: string;
  readonly style?: React.CSSProperties;
}

/** One looping clip: plays while it's on screen and shown, never under reduced motion. */
function Clip({ clip, width, height, className = '', style }: ClipProps) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    video.muted = true; // iOS only autoplays muted video; set the property, not just the attribute.
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    let inView = false;
    const update = () => {
      if (inView && !reduce.matches) void video.play().catch(() => {});
      else video.pause();
    };
    // The clip hidden by the theme (display: none) never intersects, so only
    // the shown one plays, and a theme switch starts the newly shown one.
    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry?.isIntersecting ?? false;
        update();
      },
      { threshold: 0.25 }
    );
    observer.observe(video);
    reduce.addEventListener('change', update);
    return () => {
      observer.disconnect();
      reduce.removeEventListener('change', update);
    };
  }, []);

  // No autoplay attribute: the effect starts playback, so reduced-motion
  // readers never see a frame of motion. Until then the poster (the loop's
  // finished state) shows. No controls, no sound: it plays like a GIF.
  return (
    <video
      ref={ref}
      className={`w-full h-auto ${className}`}
      style={style}
      src={clip.video}
      poster={clip.poster}
      muted
      loop
      playsInline
      // Not "metadata": Chrome treats that as a hint and buffers seconds of the
      // hidden theme's clip too. play() loads the shown one when it's needed.
      preload="none"
      width={width}
      height={height}
      aria-hidden="true"
      tabIndex={-1}
    />
  );
}

interface ProjectMediaProps {
  project: Project;
  className?: string;
}

/**
 * The project's demo loop in the site's theme, or a gradient with its initial
 * until it has one. Decorative: the caption or card text says what it shows.
 */
export function ProjectMedia({ project, className = '' }: ProjectMediaProps) {
  const media = project.media;

  if (!media) {
    return (
      <div className={`relative w-full aspect-video ${className}`} aria-hidden="true">
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(to bottom right, color-mix(in srgb, var(--accent) 30%, transparent), color-mix(in srgb, var(--accent-deep) 30%, transparent))',
          }}
        />
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="font-serif text-5xl md:text-6xl text-white/50">{project.title.charAt(0)}</span>
        </div>
      </div>
    );
  }

  // The recording's own rounded corners, scaled with the frame's width.
  // Container units resolve against the frame, so the radius sits on the video.
  const style = media.radius
    ? { borderRadius: `calc(100cqw * ${media.radius.px} / ${media.radius.atWidth})` }
    : undefined;

  return (
    <div className={`@container ${className}`}>
      <Clip clip={media.light} width={media.width} height={media.height} style={style} className="block dark:hidden" />
      <Clip clip={media.dark} width={media.width} height={media.height} style={style} className="hidden dark:block" />
    </div>
  );
}
