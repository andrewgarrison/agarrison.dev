'use client';

import { forwardRef } from 'react';

import { GlassCard } from '@/components/ui/GlassCard';

// One span per letter, for the intro's letter-by-letter animation.
const letters = (word: string) => Array.from(word, (char, position) => ({ char, id: `${word}-${position}` }));
const FIRST = letters('Andrew');
const LAST = letters('Garrison');

export const Hero = forwardRef<HTMLElement>((props, ref) => (
  <section ref={ref} className="absolute inset-0 flex flex-col items-center justify-center p-4 md:p-6">
    <GlassCard className="max-w-2xl w-full px-0 py-8 sm:px-8 md:p-12 text-center" variant="ghost">
      <h1 className="hero-heading font-serif text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-medium tracking-tight text-white mb-6">
        <span className="whitespace-nowrap">
          {FIRST.map(({ char, id }) => (
            <span key={id} className="char inline-block">
              {char}
            </span>
          ))}
        </span>{' '}
        <em className="text-white/90 whitespace-nowrap inline-block">
          {LAST.map(({ char, id }) => (
            <span key={id} className="char inline-block">
              {char}
            </span>
          ))}
        </em>
      </h1>
      <p className="hero-subheading text-lg md:text-xl text-white/80 max-w-md mx-auto">Product engineer, tinkerer.</p>
    </GlassCard>
  </section>
));

Hero.displayName = 'Hero';
