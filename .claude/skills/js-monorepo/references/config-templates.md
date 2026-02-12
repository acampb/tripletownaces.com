# Config Templates

Root-level config file templates for the JS monorepo.

## Table of Contents

- [pnpm-workspace.yaml](#pnpm-workspaceyaml)
- [turbo.json](#turbojson)
- [tsconfig.base.json](#tsconfigbasejson)
- [eslint.config.mjs](#eslintconfigmjs)
- [prettier.config.mjs](#prettierconfigmjs)
- [.prettierignore](#prettierignore)
- [.gitignore](#gitignore)
- [.editorconfig](#editorconfig)

---

## pnpm-workspace.yaml

```yaml
packages:
  - 'apps/*'
  - 'packages/*'

# Dependency catalogs: define versions once, reference with catalog: protocol
# See: https://pnpm.io/catalogs
catalog:
  # React ecosystem
  react: ^19.0.0
  react-dom: ^19.0.0
  # Validation
  zod: ^3.24.1
  # shadcn/ui ecosystem (see references/shadcn-setup.md for initialization)
  class-variance-authority: ^0.7.1
  clsx: ^2.1.1
  tailwind-merge: ^2.6.0
  lucide-react: ^0.468.0
  # Radix UI — uncomment as you add shadcn components:
  # '@radix-ui/react-dialog': ^1.1.0
  # '@radix-ui/react-popover': ^1.1.0
  # '@radix-ui/react-select': ^2.1.0
  # '@radix-ui/react-slot': ^1.1.0
  # Common utilities (add as needed)
  # date-fns: ^4.1.0

# Named catalogs for grouped concerns
# catalogs:
#   testing:
#     vitest: ^2.1.0
#     '@testing-library/react': ^16.0.0
```

**Key points:**
- The `catalog:` section defines shared dependency versions used across all packages
- Use `catalog:` protocol in package.json files instead of version ranges: `"react": "catalog:"`
- Named catalogs (e.g., `catalogs.testing`) are referenced as `"vitest": "catalog:testing"`
- Eliminates version drift - upgrade a dep once in `pnpm-workspace.yaml`, not in every package.json
- Dependabot and Renovate both support catalogs
- Update version ranges here to current stable when initializing a new project

## turbo.json

```json
{
  "$schema": "https://turbo.build/schema.json",
  "globalEnv": ["CI", "NODE_ENV"],
  "tasks": {
    "format": {
      "cache": false,
      "outputs": []
    },
    "lint": {
      "dependsOn": ["^format"],
      "inputs": ["src/**/*.ts", "src/**/*.tsx", "eslint.config.*"],
      "outputs": [],
      "outputLogs": "errors-only"
    },
    "typecheck": {
      "dependsOn": ["^typecheck"],
      "outputs": []
    },
    "validate": {
      "dependsOn": ["lint"],
      "outputs": []
    },
    "build": {
      "dependsOn": ["^build", "validate", "typecheck"],
      "env": ["NEXT_PUBLIC_*", "VITE_*"],
      "outputs": ["dist/**", ".next/**", "tsconfig.tsbuildinfo", "bin/**"],
      "outputLogs": "new-only"
    },
    "test": {
      "dependsOn": ["^build"],
      "inputs": ["src/**/*.ts", "src/**/*.tsx", "tests/**", "vitest.config.*", "jest.config.*"],
      "outputs": [],
      "outputLogs": "new-only"
    },
    "test:integration": {
      "outputs": [],
      "outputLogs": "new-only"
    },
    "dev": {
      "cache": false,
      "persistent": true,
      "interruptible": true
    }
  }
}
```

**Environment variable handling:**
- `globalEnv` - Affects ALL task hashes. Use sparingly (CI, NODE_ENV only).
- Per-task `env` - Affects only that task's hash. Supports wildcards (`NEXT_PUBLIC_*`).
- `passThroughEnv` - Available to task runtime but does NOT affect cache hash (for secrets, display vars).
- Turborepo auto-detects framework prefixes (`NEXT_PUBLIC_*`, `VITE_*`, `REACT_APP_*`).

**Caching improvements:**
- `inputs` on lint/test tasks means only source file changes bust the cache (not README edits, etc.)
- `outputLogs: "errors-only"` for lint keeps CI output clean - only shows failures
- `outputLogs: "new-only"` for build/test shows output only on cache misses

**Notes:**
- Add `prisma:generate` task if using Prisma: `{ "cache": false, "outputs": [] }`
- If using Prisma, add `"prisma:generate"` to `typecheck.dependsOn`
- For packages with no upstream dependencies (e.g., Go services), override with package-scoped tasks:
  ```json
  "@your-org/some-service#build": {
    "dependsOn": [],
    "outputs": ["bin/**"]
  }
  ```

## tsconfig.base.json

```json
{
  "$schema": "https://json.schemastore.org/tsconfig",
  "compilerOptions": {
    "target": "ES2021",
    "module": "ESNext",
    "lib": ["ES2021", "DOM"],
    "moduleResolution": "Node",
    "allowJs": false,
    "strict": true,
    "noImplicitOverride": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "verbatimModuleSyntax": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true
  },
  "exclude": ["node_modules", "dist", "build", ".turbo"]
}
```

**Key settings:**
- `verbatimModuleSyntax: true` - Forces explicit `import type` / `export type` usage. Prevents runtime imports of type-only modules. Modern replacement for `isolatedModules` + `importsNotUsedAsValues`.
- `strict: true` - Enables all strict type-checking flags.
- Add `"experimentalDecorators": true` and `"emitDecoratorMetadata": true` if using NestJS.
- Each package/app extends this with its own `tsconfig.json`.

**Module resolution note:** The base config uses `"module": "ESNext"` + `"moduleResolution": "Node"` for broad compatibility. Individual packages may override:
- Bundled apps (Next.js, Vite): Can use `"module": "preserve"` + `"moduleResolution": "bundler"` for stricter ESM handling
- Node.js apps (NestJS, CLI): Can use `"module": "NodeNext"` + `"moduleResolution": "NodeNext"` for correct CJS/ESM semantics
- Compiled library packages: Keep `"module": "CommonJS"` for maximum consumer compatibility

## eslint.config.mjs

```javascript
import js from '@eslint/js'
import tseslint from 'typescript-eslint'

export default tseslint.config(
  {
    ignores: [
      '**/node_modules/**',
      '**/dist/**',
      '**/build/**',
      '.turbo/**',
      '.next/**',
      'coverage/**'
    ]
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['**/*.ts', '**/*.tsx'],
    languageOptions: {
      parserOptions: {
        tsconfigRootDir: import.meta.dirname,
        projectService: {
          allowDefaultProject: ['*.config.ts', '*.config.mjs', '*.config.js']
        }
      }
    },
    rules: {
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }
      ]
    }
  }
)
```

**Key decisions:**
- ESLint 9 flat config (not legacy `.eslintrc`)
- `projectService` with `allowDefaultProject` - Automatically discovers the correct tsconfig for each file. `allowDefaultProject` handles config files that live outside any tsconfig's `include`.
- `tsconfigRootDir: import.meta.dirname` anchors type resolution to root
- Underscore-prefixed variables are allowed unused (common pattern for destructuring)
- ESLint 9 flat config handles ignores inline (no separate `.eslintignore` file needed)

**Scaling for larger monorepos:** For 5+ packages, consider extracting to a shared `@your-org/eslint-config` package with presets (base, react, node). Each package then imports and extends the shared config with its own `eslint.config.mjs`.

**Optional additions:**
- `@next/eslint-plugin-next` for Next.js apps (or use `eslint-config-next/core-web-vitals`)
- `eslint-plugin-react-hooks` for React hooks rules
- `eslint-plugin-import-x` (modern fork of eslint-plugin-import) for import ordering/validation with flat config support

## prettier.config.mjs

```javascript
export default {
  semi: false,
  singleQuote: true,
  tabWidth: 2,
  trailingComma: 'none',
  printWidth: 80,
  bracketSpacing: true,
  arrowParens: 'always',
  endOfLine: 'lf',
  plugins: [
    '@trivago/prettier-plugin-sort-imports',
    'prettier-plugin-tailwindcss'
  ],
  importOrder: [
    '^react$',
    '^next(.*)$',
    '^@your-org/(.*)$',
    '^@/(.*)$',
    '^[a-zA-Z0-9]',
    '^[.][.]/(.*)$',
    '^[.]/(.*)$'
  ],
  importOrderSeparation: true,
  importOrderSortSpecifiers: true,
  importOrderParserPlugins: ['jsx', 'typescript', 'decorators-legacy'],
  tailwindFunctions: ['cn', 'clsx']
}
```

**Notes:**
- Replace `@your-org` with your actual package scope (e.g., `@acme`)
- Add framework-specific groups to `importOrder` as needed (e.g., `'^@nestjs/(.*)$'`)
- Add `'prettier-plugin-prisma'` to plugins if using Prisma
- `tailwindFunctions` ensures `cn()` and `clsx()` get Tailwind class sorting
- Do NOT use `eslint-plugin-prettier` (running Prettier as an ESLint rule hurts performance)

**Import order produces:**
```typescript
import React from 'react'
import { useRouter } from 'next/navigation'

import { UserSchema } from '@your-org/contracts'

import { Button } from '@/components/ui/button'

import axios from 'axios'

import { helpers } from '../utils'

import { local } from './local'
```

## .prettierignore

```
# Build outputs
dist/
build/
.next/
out/

# Dependencies
node_modules/

# Generated files
*.tsbuildinfo
pnpm-lock.yaml

# Turborepo cache
.turbo/

# Coverage
coverage/
```

## .gitignore

```gitignore
# Dependencies
node_modules/

# Turborepo cache
.turbo/

# Build outputs
dist/
build/
.next/
out/

# TypeScript build info
*.tsbuildinfo

# pnpm
.pnpm-debug.log*

# Environment variables
.env
.env.local
.env.*.local

# Test coverage
coverage/

# OS files
.DS_Store
Thumbs.db

# IDE (allow shared settings)
.vscode/*
!.vscode/settings.json
!.vscode/extensions.json
.idea/

# ESLint cache
.eslintcache

# Misc
*.tgz
.cache/
.vercel/
```

## .editorconfig

```ini
root = true

[*]
charset = utf-8
indent_style = space
indent_size = 2
end_of_line = lf
insert_final_newline = true
trim_trailing_whitespace = true

[*.md]
trim_trailing_whitespace = false
```

**Notes:**
- Add `[*.prisma]` section with `indent_size = 2` if using Prisma
