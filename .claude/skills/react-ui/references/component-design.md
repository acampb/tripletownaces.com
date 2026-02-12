# Component Design Principles

Design philosophy for building reusable UI components. Reference when creating new components or reviewing component architecture.

## Contents

- [Compound Components over Render Props](#compound-components-over-render-props)
- [Variant Props over Raw Classes](#variant-props-over-raw-classes)
- [Icon Sizing Internal to Components](#icon-sizing-internal-to-components)
- [Semantic Components over Abstract Primitives](#semantic-components-over-abstract-primitives)
- [Component Extension Principles](#component-extension-principles)
- [Config Derivation Patterns](#config-derivation-patterns)
- [Opinionated vs Flexible Patterns](#opinionated-vs-flexible-patterns)
- [React Server Component Classification](#react-server-component-classification)
- [Container Queries for Shared Components](#container-queries-for-shared-components)
- [Animation Guidance](#animation-guidance)

## Compound Components over Render Props

```typescript
// CORRECT - Compound components (matches shadcn patterns)
<Sidebar>
  <SidebarGroup label="Navigation">
    <SidebarItem icon={HomeIcon} variant="active">Dashboard</SidebarItem>
  </SidebarGroup>
</Sidebar>

// WRONG - Render props pattern
<Sidebar
  items={items}
  renderItem={(item) => <div>{item.label}</div>}
/>
```

## Variant Props over Raw Classes

```typescript
// CORRECT - Semantic variant prop
<SidebarItem variant="active" />

// WRONG - Passing raw classes
<SidebarItem color="text-primary bg-primary-muted" />
```

## Icon Sizing Internal to Components

```typescript
// CORRECT - Consumer passes component, pattern sizes it
<SidebarItem icon={HomeIcon} />  // Pattern applies size-4 internally

// WRONG - Consumer responsible for sizing
<SidebarItem icon={<HomeIcon className="size-4" />} />
```

## Semantic Components over Abstract Primitives

Prefer purpose-named components over thin wrappers:

```typescript
// WRONG - Abstract primitives require boilerplate assembly
<Section>
  <Card title="Overview"><p>...</p></Card>
</Section>

// CORRECT - Semantic components handle the pattern
<FeatureSummary>Users can reset passwords via email link...</FeatureSummary>
<PrerequisiteList>
  <Prerequisite href="/docs/setup">
    Database migrations must be applied first
  </Prerequisite>
</PrerequisiteList>
```

## Think Beyond the Immediate Use Case

When designing components, consider future applications. Name and design for the general pattern, not just the current domain.

---

## Component Extension Principles

**Extend existing components instead of duplicating:**

1. Check if the existing component can be extended with optional props
2. Add new props with sensible defaults (backward compatible)
3. Create a higher-level wrapper if needed

```typescript
// CORRECT - extend with optional props
export interface DataGridProps {
  records: DataRecord[]
  viewMode?: 'table' | 'card'
  toolbar?: React.ReactNode
  footer?: React.ReactNode
}

// WRONG - duplicate component for slight variation
```

**Extract when pattern appears twice.** The second usage is the signal to extract.

**Delete local components after extraction.** Don't leave them as "fallbacks."

---

## Config Derivation Patterns

When mapping enums to UI config (icons, colors, labels), use convention-based derivation:

```typescript
function getStatusConfig(status: string, overrides?: Partial<StatusConfig>): StatusConfig {
  // Convention: *_COMPLETED -> success/CheckCircle
  // Convention: *_PENDING -> warning/Clock
  const derived = deriveFromConvention(status)
  return { ...derived, ...overrides }
}

// Most statuses need no config
const config = getStatusConfig('ORDER_COMPLETED')  // Derives automatically

// Override only exceptions
const config = getStatusConfig('PAYMENT_DECLINED', { variant: 'destructive' })
```

Benefits: fewer config lines, new statuses get sensible defaults automatically.

---

## Opinionated vs Flexible Patterns

| Level       | Example                     | Consumer Code | Use When                |
| ----------- | --------------------------- | ------------- | ----------------------- |
| Flexible    | `Sidebar` + `SidebarItem`   | ~30 lines     | Varied layouts needed   |
| Opinionated | `AppNav`                    | ~3 lines      | Consistent across pages |

Create opinionated patterns when: same composition appears 3+ times, minimal variation, high-level component significantly reduces consumer code.

---

## React Server Component Classification

Shared UI package components need explicit `'use client'` classification:

**Needs `'use client'`:** Any component using hooks (`useState`, `useEffect`, `useRef`, etc.), event handlers (`onClick`, `onChange`, etc.), or browser APIs (`window`, `document`, `localStorage`).

**Does NOT need it:** Pure rendering components that accept props and return JSX with no interactivity (icons, layout wrappers, static display components).

**Where to place the directive:**

```typescript
// CORRECT - At the top of the component file
'use client'

import { useState } from 'react'
export function InteractiveComponent() { ... }
```

Do NOT add `'use client'` to barrel exports (`index.ts`). Place it on individual component files — this lets the bundler tree-shake server-safe components.

**Rule of thumb:** When in doubt, start without the directive. The build will error if a client-only API is used in a server context.

---

## Container Queries for Shared Components

Shared components should use **container queries** (`@container`) instead of media queries so they adapt to their container size, not the viewport:

```typescript
// CORRECT - Adapts to container width (works in any layout)
<div className="@container">
  <div className="grid grid-cols-1 @md:grid-cols-2 @lg:grid-cols-3">
    {items.map(item => <Card key={item.id} {...item} />)}
  </div>
</div>

// AVOID in shared components - viewport-dependent
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
```

Container queries are built into Tailwind v4. For Tailwind v3, use the `@tailwindcss/container-queries` plugin.

**When to use:** Any shared component that renders in different-width containers across the app (cards, grids, dashboard widgets). Page-level layout can still use viewport breakpoints.

---

## Animation Guidance

Prefer **CSS transitions** for simple state changes (hover, focus, open/close). Use a motion library (`motion` / `framer-motion`) for orchestrated animations (enter/exit, layout, staggered lists). Use the **View Transition API** for page-level transitions.

Keep animations subtle and respect `prefers-reduced-motion`.
