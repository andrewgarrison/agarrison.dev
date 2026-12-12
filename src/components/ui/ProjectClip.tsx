'use client';

import { useEffect, useRef } from 'react';

import type { ProjectClip as Clip } from '@/data/projects';

// A pause() during play() rejects it, and so does blocked autoplay. Either way
// the poster stays up, which is the right fallback, so there's nothing to report.
async function playQuietly(video: HTMLVideoElement) {
  try {
    await video.play();
  } catch {
    // Interrupted or blocked: the poster shows instead.
  }
}

interface ClipProps {
  readonly clip: Clip;
  readonly width: number;
  readonly height: number;
  readonly className?: string;
  readonly style?: React.CSSProperties;
}

/** One looping clip: plays while it's on screen and shown, never under reduced motion. */
export function ProjectClip({ clip, width, height, className = '', style }: ClipProps) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) {
      return;
    }
    // Set the property, not just the attribute: iOS only autoplays muted video.
    video.muted = true;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    let inView = false;
    const update = () => {
      if (inView && !reduce.matches) {
        void playQuietly(video);
      } else {
        video.pause();
      }
    };
    // The clip hidden by the theme (display: none) never intersects, so only
    // the shown one plays, and a theme switch starts the newly shown one.
    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        update();
      },
      { threshold: 0.25 },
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
