import { clsx, type ClassValue } from "clsx"
import { extendTailwindMerge, validators } from "tailwind-merge"

// NOTE: tailwind-merge only knows Tailwind's default scales. Accepting any name here
// lets the tokens in src/app/tokens.css override a component's own classes, such as
// `p-card` over `p-4`. Text sizes need no entry: it already reads names like `2xs`.
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      spacing: [validators.isAnyNonArbitrary],
      radius: [validators.isAnyNonArbitrary],
    },
  },
})

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
