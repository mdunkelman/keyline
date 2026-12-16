import { clsx, type ClassValue } from 'clsx'
import { extendTailwindMerge } from 'tailwind-merge'

/**
 * Merge class names, letting later Tailwind classes override earlier ones
 * (so a consumer's `className="h-10"` wins over a component's `h-8`).
 * tailwind-merge is told about Keyline's custom text sizes so it doesn't
 * confuse `text-sm` (size) with `text-fg` (color).
 */
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      'font-size': [{ text: ['2xs', 'xs', 'sm', 'md', 'lg', 'xl', '2xl', '3xl'] }],
    },
  },
})

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
