import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

/**
 * Utility function to merge Tailwind CSS classes with clsx.
 * This combines clsx's conditional class logic with tailwind-merge's
 * intelligent CSS class deduplication for Tailwind v4.
 *
 * @param inputs - Class values to merge (strings, objects, arrays)
 * @returns Merged class string with duplicates removed
 *
 * @example
 * ```tsx
 * // Basic usage
 * cn('px-2 py-1', 'px-4') // => 'py-1 px-4'
 *
 * // Conditional classes
 * cn('base-class', {
 *   'bg-red-500': hasError,
 *   'bg-green-500': isSuccess
 * })
 *
 * // With Tailwind v4 CSS variables
 * cn('text-primary-600', 'hover:text-primary-700')
 * ```
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Type-safe style builder for component variants.
 * Useful for creating component variant systems.
 *
 * @param base - Base classes always applied
 * @param variants - Variant map with class overrides
 * @returns Function to apply variant classes
 *
 * @example
 * ```tsx
 * const buttonVariants = cva(
 *   'px-4 py-2 rounded',
 *   {
 *     variants: {
 *       size: {
 *         sm: 'text-sm px-2 py-1',
 *         lg: 'text-lg px-6 py-3'
 *       }
 *     }
 *   }
 * )
 * ```
 */
export function cva<Base extends string, Variants extends Record<string, Record<string, string>>>(
  base: Base,
  variants: Variants
) {
  return (variantConfig: {
    [K in keyof Variants]?: keyof Variants[K]
  }) => {
    let classes: string = base
    for (const [key, value] of Object.entries(variantConfig)) {
      const variantMap = variants[key as keyof Variants]
      if (variantMap && value) {
        const variantValue = variantMap[value as string]
        if (variantValue) {
          classes += ` ${variantValue}`
        }
      }
    }
    return classes
  }
}
