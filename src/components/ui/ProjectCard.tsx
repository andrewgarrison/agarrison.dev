'use client';

import Link from 'next/link';
import { GlassCard } from './GlassCard';
import { ProjectMedia } from './ProjectMedia';
import { ProjectStatus } from './ProjectStatus';
import { ProjectDefinition } from './ProjectDefinition';
import type { Project } from '@/data/projects';

interface ProjectCardProps {
  project: Project;
  index: number;
}

export function ProjectCard({ project, index }: ProjectCardProps) {
  return (
    <div
      className="project-card"
      style={{ '--card-index': index } as React.CSSProperties}
    >
      <Link
        href={`/projects/${project.slug}`}
        className="block rounded-[var(--radius-lg)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
      >
        <GlassCard
          as="article"
          className="h-full flex flex-col overflow-hidden group"
          variant="default"
          hover
        >
          <div className="p-3 pb-0">
            <ProjectMedia project={project} className="overflow-hidden rounded-[var(--radius-md)]" />
          </div>

          <div className="flex-1 p-5 md:p-6 flex flex-col">
            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 mb-2">
              <h3 className="font-serif text-2xl md:text-3xl font-medium text-white leading-tight">
                {project.title}
              </h3>
              <ProjectStatus project={project} />
            </div>

            {project.definition && (
              <ProjectDefinition definition={project.definition} variant="card" />
            )}

            <p className="text-sm md:text-base text-white/70 mb-4 flex-1">
              {project.overview}
            </p>

            <div className="flex items-end justify-between gap-3 mt-auto">
              <div className="flex flex-wrap gap-1.5">
                {project.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-2 py-0.5 text-xs rounded-full bg-white/10 text-white/60 border border-white/10"
                  >
                    {tag}
                  </span>
                ))}
              </div>
              <span className="text-sm text-white/80 whitespace-nowrap transition-transform duration-300 group-hover:translate-x-1">
                Read more <span aria-hidden="true">→</span>
              </span>
            </div>
          </div>
        </GlassCard>
      </Link>
    </div>
  );
}
