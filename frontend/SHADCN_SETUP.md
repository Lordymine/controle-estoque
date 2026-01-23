# shadcn/ui Setup with Tailwind v4

This project uses **shadcn/ui** components with **Tailwind CSS v4** and **Next.js 16.1.1**.

## Installation Verification

✅ **Verified Compatible**: Next.js 16.1.1 + Tailwind v4 + shadcn/ui
- See `dependency-compatibility-report.md` for full compatibility analysis

## Configuration Files

### 1. `components.json`
shadcn/ui configuration file:
- **Style**: "new-york" (modern, clean design)
- **RSC**: Enabled (React Server Components support)
- **CSS**: `styles/globals.css` (Tailwind v4 CSS-first)
- **Tailwind Config**: `tailwind.config.ts` (minimal, for component detection)
- **Base Color**: Neutral (uses CSS variables)
- **Aliases**: Configured for `@/components`, `@/lib`, etc.

### 2. `tailwind.config.ts`
Minimal Tailwind config for shadcn/ui compatibility:
```typescript
{
  content: ['./**/*.{js,ts,jsx,tsx,mdx}'],  // Component detection
  theme: { extend: {} },  // Most theme in CSS via @theme
  plugins: [require('@tailwindcss/animate')]
}
```

### 3. `styles/globals.css`
Complete Tailwind v4 setup with:
- `@import "tailwindcss"` - Tailwind v4 CSS-first import
- `@theme { }` - CSS variables for colors, spacing, etc.
- OKLCH color palette (modern color space)
- Semantic colors (primary, secondary, success, warning, error)
- Global base styles

### 4. `lib/utils.ts`
Utility functions for shadcn/ui:
- `cn()` - Merge Tailwind classes with clsx and tailwind-merge
- `cva()` - Type-safe variant builder

## Adding Components

### Using the CLI

```bash
cd frontend
npx shadcn@latest add [component-name]
```

**Examples:**
```bash
# Add button component
npx shadcn@latest add button

# Add multiple components
npx shadcn@latest add button card input label select

# Add all common components
npx shadcn@latest add button card input label select textarea dialog dropdown-menu table toast
```

### What the CLI Does

When you run `npx shadcn@latest add button`:
1. Downloads component code from shadcn/ui registry
2. Creates `components/ui/button.tsx`
3. Installs any missing dependencies
4. Component is ready to use immediately

### Using Components

```tsx
import { Button } from "@/components/ui/button"

export default function Page() {
  return (
    <Button variant="default" size="md">
      Click me
    </Button>
  )
}
```

## Tailwind v4 Specific Notes

### CSS-First Configuration

Tailwind v4 uses CSS-first configuration:
- ✅ **DO**: Define theme in `styles/globals.css` using `@theme`
- ❌ **DON'T**: Define theme colors in `tailwind.config.ts`
- Keep `tailwind.config.ts` minimal for shadcn/ui compatibility

### OKLCH Color Space

Tailwind v4 uses OKLCH for colors (better than HSL):
```css
@theme {
  --color-primary-500: oklch(0.55 0.22 250);
  --color-primary-600: oklch(0.45 0.20 250);
}
```

### CSS Variables

All colors, spacing, and values are CSS variables:
```css
/* In globals.css @theme block */
--color-primary-500: oklch(0.55 0.22 250);
--radius-md: 0.375rem;
--spacing-md: 1rem;
```

Use them in Tailwind classes:
```tsx
<div className="bg-primary-500 rounded-[var(--radius-md)] p-[var(--spacing-md)]">
```

Or use standard Tailwind utilities (automatically mapped):
```tsx
<div className="bg-primary-500 rounded-md p-4">
```

## Dependencies

Required packages (already in `package.json`):

**Runtime:**
- `class-variance-authority` - Component variants (cva)
- `clsx` - Conditional classes
- `tailwind-merge` - Intelligent Tailwind class merging
- `lucide-react` - Icon library

**Development:**
- `tailwindcss` - Tailwind v4
- `@tailwindcss/postcss` - PostCSS plugin for v4
- `@tailwindcss/animate` - Animation utilities for v4

## Component Customization

All shadcn/ui components are fully customizable:

1. **Edit component files** in `components/ui/`
2. **Modify styles** using Tailwind classes
3. **Update variants** using `class-variance-authority`
4. **Change behavior** as needed

You own the code - no dependency lock-in!

## Common Components

Here are commonly used shadcn/ui components for this project:

### Form Components
- `button` - Button with variants
- `input` - Text input
- `label` - Form label
- `textarea` - Multi-line text input
- `select` - Dropdown select

### Layout Components
- `card` - Card container
- `separator` - Visual divider
- `scroll-area` - Custom scrollable area

### Feedback Components
- `toast` - Notification messages
- `alert` - Alert banners
- `dialog` - Modal dialogs

### Data Display
- `table` - Data table
- `badge` - Status badges
- `avatar` - User avatars

### Navigation
- `dropdown-menu` - Context menus
- `tabs` - Tabbed content
- `pagination` - Page navigation

## Troubleshooting

### Component Not Found

If you get "Module not found" error:
```bash
# Re-add the component
npx shadcn@latest add [component-name] --overwrite
```

### Styles Not Applied

1. Check `styles/globals.css` has `@import "tailwindcss"`
2. Verify `tailwind.config.ts` content paths include components
3. Restart dev server: `npm run dev`

### TypeScript Errors

1. Ensure `tsconfig.json` has path aliases:
   ```json
   {
     "compilerOptions": {
       "paths": {
         "@/*": ["./*"],
         "@/components/*": ["./components/*"],
         "@/lib/*": ["./lib/*"]
       }
     }
   }
   ```

2. Restart TypeScript server in your IDE

## Resources

- [shadcn/ui Documentation](https://ui.shadcn.com)
- [shadcn/ui Components](https://ui.shadcn.com/docs/components)
- [Tailwind CSS v4 Docs](https://tailwindcss.com/docs/v4-beta)
- [Next.js 16 Documentation](https://nextjs.org/docs)

## Status

✅ **Configured and Ready**
- components.json created
- lib/utils.ts created
- components/ui/ directory ready
- Dependencies added to package.json
- Tailwind v4 integration complete
- OKLCH color palette configured

**Next step**: Add components as needed using `npx shadcn@latest add [component]`
