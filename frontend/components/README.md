# Components

This directory contains React components for the application.

## UI Components (`components/ui/`)

The `ui/` directory contains **shadcn/ui** components - copy-paste components that you own and customize.

### Adding New Components

To add new shadcn/ui components, use the CLI:

```bash
cd frontend
npx shadcn@latest add [component-name]
```

**Examples:**
```bash
# Add a button component
npx shadcn@latest add button

# Add multiple components
npx shadcn@latest add button card input label

# Add with overwrite confirmation
npx shadcn@latest add button --overwrite
```

### Available Components

Common shadcn/ui components:
- `button` - Button component with variants
- `card` - Card container component
- `input` - Form input component
- `label` - Form label component
- `table` - Table component for data display
- `dialog` - Modal/dialog component
- `toast` - Notification component
- And many more...

See [shadcn/ui documentation](https://ui.shadcn.com/docs/components) for full list.

### Component Customization

All components in `components/ui/` are fully customizable:
- Edit component files directly
- Styles use Tailwind v4 CSS variables
- Components are owned by you (no dependency lock-in)

### Tailwind v4 Integration

These components use Tailwind CSS v4 with:
- **CSS-first configuration** via `styles/globals.css`
- **OKLCH color space** for modern color support
- **CSS variables** defined in `@theme` directive
- **Component detection** via `tailwind.config.ts`

## Custom Components

Create your own application-specific components in this directory (outside of `ui/`).

**Example structure:**
```
components/
├── ui/              # shadcn/ui components (do not modify structure)
├── products/        # Product-related components
├── sales/           # Sale-related components
└── layout/          # Layout components
```
