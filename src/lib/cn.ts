import { clsx, type ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

// Ensina o tailwind-merge que shadow-cta etc. são sombras (tokens próprios do tema).
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      'font-family': [{ font: ['sans', 'display', 'icon'] }],
      shadow: [{ shadow: ['cta', 'cta-lg', 'cta-sm', 'segment', 'google', 'toast', 'login', 'modal', 'device'] }],
    },
  },
});

/** Junta classes condicionais e resolve conflitos do Tailwind (a última vence). */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
