import type { ProjectDefinition as Definition } from '@/data/projects';

interface ProjectDefinitionProps {
  definition: Definition;
  /** Card: one line under the title. Detail: the full entry, with how it connects. */
  variant: 'card' | 'detail';
}

// Some browsers slant emoji inside italic text. Wrap each one so it stays upright.
// Split with a capture group, the emoji land at the odd positions.
const EMOJI = /(?<emoji>\p{Extended_Pictographic}(?:️|‍\p{Extended_Pictographic})*)/u;
function uprightEmoji(text: string) {
  const parts = text.split(EMOJI).map((part, position) => ({ part, id: `${position}:${part}` }));
  return parts.map(({ part, id }, position) =>
    position % 2 === 1 ? (
      <span key={id} className="not-italic">
        {part}
      </span>
    ) : (
      part
    ),
  );
}

// A dictionary-style entry, so a project named after a real word is read as
// that word first.
export function ProjectDefinition({ definition, variant }: ProjectDefinitionProps) {
  const { term, pronunciation, partOfSpeech, meaning, connection, aside } = definition;

  if (variant === 'card') {
    return (
      <p className="text-sm text-white/60 mb-3">
        <dfn className="font-serif italic text-white/80">{term}</dfn>
        {partOfSpeech !== undefined && <span className="italic"> {partOfSpeech}.</span>} {meaning}
      </p>
    );
  }

  return (
    <aside aria-label={`What ${term} means`} className="border-l-2 border-white/25 pl-4 md:pl-5 flex flex-col gap-2">
      <p className="text-white/80">
        <dfn className="font-serif italic text-2xl text-white">{term}</dfn>
        {pronunciation !== undefined && <span className="text-white/55 text-sm ml-2">/{pronunciation}/</span>}
        {partOfSpeech !== undefined && <span className="text-white/55 text-sm italic ml-2">{partOfSpeech}</span>}
      </p>
      <p className="text-white/80 leading-relaxed">{meaning}</p>
      {connection !== undefined && <p className="text-white/65 leading-relaxed">{connection}</p>}
      {aside !== undefined && <p className="text-sm text-white/50 italic">{uprightEmoji(aside)}</p>}
    </aside>
  );
}
