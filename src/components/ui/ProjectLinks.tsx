import type { Project } from '@/data/projects';

type LinkKind = keyof NonNullable<Project['links']>;

const linkLabels: Record<LinkKind, string> = {
  live: 'Visit site',
  docs: 'Play in the docs',
  github: 'Read the source',
  npm: 'npm',
};

// The order the buttons appear in.
const linkOrder: LinkKind[] = ['live', 'docs', 'github', 'npm'];

export function ProjectLinks({ project }: { project: Project }) {
  const links = linkOrder.flatMap((kind) => {
    const href = project.links?.[kind];
    return href === undefined ? [] : [{ kind, href }];
  });
  if (links.length === 0) {
    return null;
  }
  return (
    <div className="flex flex-wrap gap-2">
      {links.map(({ kind, href }) => (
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
