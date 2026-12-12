import type { Project } from '@/data/projects';

import { ProjectClip } from './ProjectClip';

interface ProjectMediaProps {
  project: Project;
  className?: string;
}

/**
 * The project's demo loop in the site's theme, or a gradient with its initial
 * until it has one. Decorative: the caption or card text says what it shows.
 */
export function ProjectMedia({ project, className = '' }: ProjectMediaProps) {
  const { media } = project;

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
      <ProjectClip
        clip={media.light}
        width={media.width}
        height={media.height}
        style={style}
        className="block dark:hidden"
      />
      <ProjectClip
        clip={media.dark}
        width={media.width}
        height={media.height}
        style={style}
        className="hidden dark:block"
      />
    </div>
  );
}
