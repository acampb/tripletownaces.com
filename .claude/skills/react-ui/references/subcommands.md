# Sub-Command Details

Detailed workflows for `/react-ui create`, `/react-ui extract`, `/react-ui componentize`, `/react-ui patterns`, and `/react-ui modernize`.

## Contents

- [/react-ui create](#react-ui-create)
- [/react-ui extract](#react-ui-extract)
- [/react-ui componentize](#react-ui-componentize)
- [/react-ui patterns](#react-ui-patterns)
- [/react-ui modernize](#react-ui-modernize)

## `/react-ui create`

Create new UI components in your component library (`packages/ui/src/components/` in monorepos, `components/` in standalone).

### Before Starting

1. **Scan** for `components.json` in the project root or `packages/ui/` (if exists) — required for shadcn CLI. If missing, **Read** the js-monorepo skill's [shadcn-setup.md](../../js-monorepo/references/shadcn-setup.md) for initialization.
2. **Scan** shadcn registry for existing primitives
3. **Scan** the project's component library for existing patterns (if exists)
4. **Scan** existing skeletons - every pattern needs a matching skeleton (if exists)

### Component Layers

| Layer     | Location               | When to Use                        |
| --------- | ---------------------- | ---------------------------------- |
| Primitive | `components/ui/`       | Adding new shadcn component (rare) |
| Pattern   | `components/patterns/` | Composing primitives for reuse     |

### Creation Flow

```
1. Research
   - Search shadcn for primitives
   - Check existing patterns for similar components
   - Determine RSC classification (needs 'use client'?)

2. Present plan to user
   - Component name, purpose, props interface
   - Primitives to compose, skeleton approach
   - Whether 'use client' is needed and why

3. After approval:
   - Create component file (with 'use client' if needed)
   - Create matching skeleton
   - Create row container (if grid-based)
   - Export from index.ts
```

### `'use client'` Decision

Follow the RSC classification rules from the "Before Any Sub-Command" read of component-design.md to determine if `'use client'` is needed.

### SSR-Incompatible Libraries

When a component uses a library that can't run on the server (Leaflet, D3, chart libraries), wrap it with Next.js `dynamic()` and `ssr: false`. The pattern component handles the complexity so consumers import and use normally.

For full SSR patterns including `'use client'`, `dynamic()`, and HydrationBoundary, use the **`/nextjs-data`** skill.

### Skeleton Rules

- Every pattern component needs a matching `{Component}Skeleton`
- Skeleton must mirror **exact DOM structure** of the component
- Use existing skeletons when composing
- Layout skeletons should use pattern skeletons, not inline Skeleton elements

### Variants with CVA

Use `cva` (class-variance-authority) for multiple visual variants:

```typescript
import { type VariantProps, cva } from 'class-variance-authority'

const variants = cva('base-classes', {
  variants: {
    variant: {
      default: 'bg-card',
      success: 'bg-success-muted border-success/20',
    },
    size: { sm: 'p-2', md: 'p-4', lg: 'p-6' }
  },
  defaultVariants: { variant: 'default', size: 'md' }
})
```

---

## `/react-ui extract`

Move code from app-specific locations to shared packages.

### When to Use

- Types, components, or hooks are used across multiple apps
- Code in an app belongs in the shared contracts or UI package
- After identifying extraction candidates during `/react-ui review`

### Extraction Flow

```
1. Identify what to extract
   - Types? -> contracts package
   - Components? -> UI package
   - Hooks? -> UI package
   - Both? -> contracts first, then UI

2. Present plan (files to create, modify, import changes)
   - Note 'use client' classification for each component

3. After approval:
   - Create file in shared package (with 'use client' if needed)
   - Add to barrel export (index.ts) — no 'use client' on barrel
   - Update imports in source
   - Remove original definition
```

### Extraction Principles

**Name generically for reuse:** `DocLink` -> `InlineLink` (works beyond docs context).

**Use asChild for Next.js Link compatibility:**

```typescript
function InlineLink({ asChild = false, ...props }) {
  const Comp = asChild ? Slot : 'a'
  return <Comp {...props} />
}
```

---

## `/react-ui componentize`

Break down large components following Single Responsibility Principle.

### When to Use

- A component exceeds 150 lines of render logic
- A component manages multiple unrelated state variables
- Review flagged SRP violations

### SRP Violation Signs

- Multiple unrelated state variables
- Multiple `useEffect` for different concerns
- Render function > 150 lines
- Component handles both data fetching AND display

### Flow

```
1. Identify responsibilities (list each concern)
2. Propose component boundaries (name, props, parent-child)
3. ASK USER: Local vs Shared?
4. After approval: create files, extract logic, update parent
```

---

## `/react-ui patterns`

Apply project conventions to existing code.

### When to Use

- Existing code uses raw Sheet/Form primitives instead of project patterns
- Review flagged pattern violations (raw Tailwind colors, useState per field, etc.)
- Migrating legacy forms to React Hook Form + Zod

### Flow

```
1. Scan target code for pattern violations (see table below)
2. Present list of violations with proposed fixes
3. After approval: apply fixes, verify theme compliance
```

### Pattern Violations to Fix

| Violation                        | Fix                                |
| -------------------------------- | ---------------------------------- |
| Raw `<Sheet>` + `<SheetContent>` | Use your project's sheet patterns  |
| `useState` per form field        | React Hook Form + Zod              |
| Inline error display markup      | Use error display components       |
| Raw Tailwind colors              | Theme variables                    |
| Custom form field layout         | Complete field components          |
| Manual loading button            | Sheet actions with isPending prop  |

### Sheet Pattern Migration

```typescript
// BEFORE: Raw Sheet with useState per field
<Sheet open={open} onOpenChange={handleOpenChange}>
  <SheetContent>
    <form onSubmit={handleSubmit}>
      <SheetHeader><SheetTitle>Edit</SheetTitle></SheetHeader>
      <Label>Name</Label>
      <Input value={name} onChange={e => setName(e.target.value)} />
      <SheetFooter>
        <Button type="submit">{isPending ? 'Saving...' : 'Save'}</Button>
      </SheetFooter>
    </form>
  </SheetContent>
</Sheet>

// AFTER: Project sheet pattern with React Hook Form
<FormSheet
  open={open}
  onOpenChange={onOpenChange}
  title="Edit"
  footer={
    <SheetFooterActions
      primaryLabel="Save"
      onPrimary={form.handleSubmit(onSubmit)}
      isPending={isPending}
    />
  }
>
  <TextField label="Name" {...form.register('name')} required />
  <FormError message={error} />
</FormSheet>
```

---

## `/react-ui modernize`

Upgrade components to latest shadcn UX patterns.

### When to Use

- shadcn/ui has released new components or patterns the project should adopt
- Existing components use deprecated patterns or outdated APIs
- Migrating to a new Tailwind or shadcn version

### Critical Rule: shadcn First, Pattern Second

**Never recreate shadcn components manually.** If shadcn has a component:

1. Install via CLI: `pnpm dlx shadcn@latest add {component} --cwd packages/ui` (monorepo) or `pnpm dlx shadcn@latest add {component}` (standalone)
2. Create pattern that composes from it (goes to `patterns/`)
3. Pattern can override styling via className props

### Flow

```
1. Query latest shadcn patterns via registry or docs
2. Compare with current implementation
3. Propose updates (show current vs modern pattern)
4. After approval: install primitive, update pattern, test
```
