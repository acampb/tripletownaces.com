# Package Patterns

Detailed structure and export patterns for monorepo packages.

## Table of Contents

- [Standardized Scripts](#standardized-scripts)
- [contracts Package (Non-Negotiable)](#contracts-package-non-negotiable)
- [ui Package (Non-Negotiable)](#ui-package-non-negotiable)
- [Creating Other Package Types](#creating-other-package-types)
- [How Apps Consume Packages](#how-apps-consume-packages)

---

## Standardized Scripts

All packages MUST use the same script names so Turborepo can orchestrate them. Every package opts in to the scripts that apply to its type.

| Script | Compiled Packages | Source Packages | Apps |
|--------|-------------------|-----------------|------|
| `lint` | `eslint .` | `eslint .` | `eslint .` |
| `typecheck` | `tsc --noEmit` | `tsc --noEmit` | `tsc --noEmit` |
| `validate` | `pnpm lint` | `pnpm lint` | `pnpm lint` |
| `build` | `tsc --build --force` | `tsc` (noEmit noop) | Framework build |
| `dev` | `tsc --build --watch` | `tsc --watch --noEmit` | Framework dev server |
| `test` | `vitest run` (if tests) | `vitest run` (if tests) | `vitest run` (if tests) |

**Why this matters:** When Turborepo runs `turbo run lint`, it executes `pnpm lint` in every package that has that script. Consistent naming means consistent orchestration.

---

## contracts Package (Non-Negotiable)

The contracts package is the single source of truth for shared types, Zod schemas, and interfaces between frontend and backend.

### Structure

```
packages/contracts/
├── src/
│   ├── index.ts              # Root barrel: re-exports all domains
│   ├── auth/
│   │   ├── index.ts          # Domain barrel
│   │   ├── schemas.ts        # Zod schemas
│   │   └── types.ts          # TypeScript types/interfaces
│   ├── users/
│   │   ├── index.ts
│   │   ├── schemas.ts
│   │   └── types.ts
│   ├── products/
│   │   ├── index.ts
│   │   ├── schemas.ts
│   │   └── types.ts
│   └── common/
│       ├── index.ts
│       ├── pagination.ts     # Shared pagination types
│       └── api-response.ts   # Standard API response wrappers
├── package.json
└── tsconfig.json
```

### package.json

```json
{
  "name": "@your-org/contracts",
  "version": "1.0.0",
  "private": true,
  "main": "./dist/index.js",
  "types": "./src/index.ts",
  "exports": {
    ".": {
      "types": "./src/index.ts",
      "default": "./dist/index.js"
    },
    "./*": {
      "types": "./src/*.ts",
      "default": "./dist/*.js"
    }
  },
  "scripts": {
    "dev": "tsc --build --watch",
    "lint": "eslint .",
    "typecheck": "tsc --noEmit",
    "validate": "pnpm lint",
    "build": "tsc --build --force"
  },
  "dependencies": {
    "zod": "catalog:"
  }
}
```

**Note:** `"zod": "catalog:"` resolves to the version defined in `pnpm-workspace.yaml` catalogs.

### tsconfig.json

```json
{
  "$schema": "https://json.schemastore.org/tsconfig",
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "outDir": "./dist",
    "rootDir": "./src",
    "module": "CommonJS",
    "moduleResolution": "Node",
    "composite": true,
    "declaration": true,
    "declarationMap": true
  },
  "include": ["src/**/*.ts"],
  "exclude": ["node_modules", "dist"]
}
```

**Key settings:**
- `composite: true` - Enables project references for incremental builds
- `declaration: true` + `declarationMap: true` - Generates `.d.ts` files with source maps. `declarationMap` lets IDE "Go to Definition" jump to actual source instead of `.d.ts` files.
- `module: CommonJS` - Maximum compatibility (both Node.js and bundlers consume it)

### Domain Organization Rules

1. **One domain per folder** - `src/auth/`, `src/users/`, etc.
2. **Each domain has a barrel** - `src/auth/index.ts` re-exports everything
3. **Schemas and types are separate files** - `schemas.ts` for Zod, `types.ts` for pure TypeScript
4. **Infer types from schemas** when possible:
   ```typescript
   // schemas.ts
   import { z } from 'zod'

   export const UserSchema = z.object({
     id: z.string().uuid(),
     email: z.string().email(),
     name: z.string().min(1)
   })

   // types.ts
   import type { z } from 'zod'
   import type { UserSchema } from './schemas'

   export type User = z.infer<typeof UserSchema>
   ```
5. **Root barrel re-exports all domains:**
   ```typescript
   // src/index.ts
   export * from './auth'
   export * from './users'
   export * from './products'
   export * from './common'
   ```

### Consumption

```typescript
// In a frontend app
import { UserSchema, type User } from '@your-org/contracts'

// In a backend app
import { UserSchema } from '@your-org/contracts'
const validated = UserSchema.parse(body)
```

---

## ui Package (Non-Negotiable)

The ui package holds all shared React components, hooks, patterns, and utilities.

### Structure

```
packages/ui/
├── src/
│   ├── index.ts              # Root barrel (minimal - prefer fine-grained imports)
│   ├── globals.css           # Theme variables (OKLCH, semantic colors)
│   ├── components/
│   │   ├── ui/               # shadcn/ui primitives
│   │   │   ├── button.tsx
│   │   │   ├── input.tsx
│   │   │   ├── dialog.tsx
│   │   │   └── ...
│   │   └── patterns/         # Composed patterns
│   │       ├── page-header.tsx
│   │       ├── data-table.tsx
│   │       ├── empty-state.tsx
│   │       └── ...
│   ├── hooks/
│   │   ├── use-debounce.ts
│   │   ├── use-media-query.ts
│   │   └── ...
│   └── lib/
│       ├── utils.ts          # cn() helper, etc.
│       └── ...
├── components.json           # shadcn CLI config (aliases, paths)
├── package.json
└── tsconfig.json
```

### shadcn/ui Initialization

The ui package is the home for all shadcn primitives and theme variables. **Read** [shadcn-setup.md](shadcn-setup.md) for the full initialization guide including `components.json` templates, CLI commands, and consuming app CSS setup.

### package.json

```json
{
  "name": "@your-org/ui",
  "version": "1.0.0",
  "private": true,
  "main": "./src/index.ts",
  "types": "./src/index.ts",
  "exports": {
    ".": "./src/index.ts",
    "./components/*": "./src/components/*.tsx",
    "./components/ui/*": "./src/components/ui/*.tsx",
    "./components/patterns/*": "./src/components/patterns/*.tsx",
    "./hooks/*": "./src/hooks/*.ts",
    "./lib/*": "./src/lib/*.ts"
  },
  "scripts": {
    "dev": "tsc --watch --noEmit",
    "lint": "eslint .",
    "typecheck": "tsc --noEmit",
    "validate": "pnpm lint",
    "build": "tsc"
  },
  "dependencies": {
    "@your-org/contracts": "workspace:*"
  },
  "peerDependencies": {
    "react": "^18.0.0 || ^19.0.0",
    "react-dom": "^18.0.0 || ^19.0.0"
  }
}
```

**Notes:**
- Add shadcn/ui dependencies as needed: `"class-variance-authority": "catalog:"`, `"clsx": "catalog:"`, `"tailwind-merge": "catalog:"`, `"lucide-react": "catalog:"`. Radix packages are added automatically when you run `pnpm dlx shadcn@latest add` — promote them to the catalog afterward.
- `workspace:*` means "use the local version of contracts"
- React is a peer dependency, not a direct dependency (avoids bundling duplicates)
- **Read** [shadcn-setup.md](shadcn-setup.md) for `components.json` templates and initialization

### tsconfig.json

```json
{
  "$schema": "https://json.schemastore.org/tsconfig",
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "noEmit": true,
    "baseUrl": ".",
    "jsx": "react-jsx",
    "lib": ["dom", "dom.iterable", "esnext"],
    "paths": {
      "@your-org/ui/*": ["./src/*"]
    }
  },
  "include": ["src/**/*.ts", "src/**/*.tsx"],
  "exclude": ["node_modules"]
}
```

**Key settings:**
- `noEmit: true` - No build step. Apps consume the raw TypeScript source.
- `jsx: "react-jsx"` - Modern JSX transform (no `import React` needed)
- `paths` enables internal self-referencing

### Fine-Grained Exports

The ui package uses fine-grained exports for tree-shaking:

```typescript
// ✓ GOOD - fine-grained import
import { Button } from '@your-org/ui/components/ui/button'
import { PageHeader } from '@your-org/ui/components/patterns/page-header'
import { useDebounce } from '@your-org/ui/hooks/use-debounce'
import { cn } from '@your-org/ui/lib/utils'

// ❌ AVOID - barrel import (pulls in everything)
import { Button, PageHeader, useDebounce, cn } from '@your-org/ui'
```

### Why No Build Step?

The ui package uses `noEmit: true` because:
1. **Apps bundle it** - Next.js/Vite already transpile TypeScript
2. **No duplicate compilation** - Source TypeScript is compiled once by the consuming bundler
3. **Better DX** - Changes reflect instantly without a build step
4. **Tree-shaking works** - Fine-grained exports let bundlers drop unused code

---

## Creating Other Package Types

### Source Package Template (config, themes)

For packages consumed as TypeScript source (no build step):

```json
{
  "name": "@your-org/config-tailwind",
  "version": "1.0.0",
  "private": true,
  "main": "./src/index.ts",
  "types": "./src/index.ts",
  "exports": {
    ".": "./src/index.ts"
  },
  "scripts": {
    "lint": "eslint .",
    "typecheck": "tsc --noEmit",
    "validate": "pnpm lint"
  }
}
```

tsconfig.json:
```json
{
  "$schema": "https://json.schemastore.org/tsconfig",
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "noEmit": true
  },
  "include": ["src/**/*.ts"],
  "exclude": ["node_modules"]
}
```

### Compiled Package Template (utilities shared with backend)

For packages that need a build step (consumed by Node.js directly):

```json
{
  "name": "@your-org/logger",
  "version": "1.0.0",
  "private": true,
  "main": "./dist/index.js",
  "types": "./src/index.ts",
  "exports": {
    ".": {
      "types": "./src/index.ts",
      "default": "./dist/index.js"
    }
  },
  "scripts": {
    "dev": "tsc --build --watch",
    "lint": "eslint .",
    "typecheck": "tsc --noEmit",
    "validate": "pnpm lint",
    "build": "tsc --build --force"
  }
}
```

tsconfig.json:
```json
{
  "$schema": "https://json.schemastore.org/tsconfig",
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "outDir": "./dist",
    "rootDir": "./src",
    "module": "CommonJS",
    "moduleResolution": "Node",
    "composite": true,
    "declaration": true,
    "declarationMap": true
  },
  "include": ["src/**/*.ts"],
  "exclude": ["node_modules", "dist"]
}
```

---

## How Apps Consume Packages

### In app's package.json

```json
{
  "dependencies": {
    "@your-org/contracts": "workspace:*",
    "@your-org/ui": "workspace:*"
  }
}
```

### In app's tsconfig.json

No special config needed. The `workspace:*` protocol + package exports handle resolution.

For Next.js apps, ensure `transpilePackages` includes workspace packages:

```javascript
// next.config.mjs
const nextConfig = {
  transpilePackages: ['@your-org/ui', '@your-org/contracts']
}
```

### CSS setup

Apps must import the shared theme from the ui package. In the app's root CSS file (e.g., `apps/web-app/src/app/globals.css`):

```css
@import '@your-org/ui/src/globals.css';

/* App-specific overrides (optional) */
```

**Read** [shadcn-setup.md](shadcn-setup.md) for the full consuming app CSS setup.

### Import patterns

```typescript
// Types from contracts
import type { User, Product } from '@your-org/contracts'
import { UserSchema, ProductSchema } from '@your-org/contracts'

// Components from ui (fine-grained)
import { Button } from '@your-org/ui/components/ui/button'
import { DataTable } from '@your-org/ui/components/patterns/data-table'

// Hooks from ui
import { useDebounce } from '@your-org/ui/hooks/use-debounce'
```
