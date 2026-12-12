import type { Project } from '@/data/projects';

const labels: Record<Project['status'], string> = {
  'in-progress': 'In progress',
  shipped: 'Shipped',
};

export function ProjectStatus({ project }: { project: Project }) {
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs rounded-full bg-white/10 border border-white/15 text-white/80 whitespace-nowrap">
      {project.status === 'in-progress' && (
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-300" aria-hidden="true" />
      )}
      {labels[project.status]}
      {project.statusNote !== undefined && <span className="text-white/50">· {project.statusNote}</span>}
    </span>
  );
}
