# shadcn/ui Monorepo Setup

Authoritative guide for initializing and configuring shadcn/ui in a pnpm monorepo.

## Contents

- [Initialization Order](#initialization-order)
- [components.json for packages/ui/](#componentsjson-for-packagesui)
- [components.json for apps/web-app/](#componentsjson-for-appsweb-app)
- [Adding Components](#adding-components)
- [globals.css in the UI Package](#globalscss-in-the-ui-package)
- [Consuming App CSS Setup](#consuming-app-css-setup)
- [Tailwind v4 Notes](#tailwind-v4-notes)

---

## Initialization Order

When setting up a monorepo with shadcn/ui, follow this order:

| Step | Skill | What Happens |
|------|-------|--------------|
| 1 | `/js-monorepo init` | Scaffolds monorepo, creates `packages/ui/`, installs pnpm catalogs |
| 2 | shadcn init (this guide) | Creates `components.json`, `globals.css`, `lib/utils.ts` in `packages/ui/` |
| 3 | `/react-ui create` | Adds shadcn primitives and composed patterns to `packages/ui/` |
| 4 | `/nextjs-data create` | Creates pages that consume components from `packages/ui/` |

---

## components.json for packages/ui/

Place this in `packages/ui/components.json`. This tells the shadcn CLI where to install primitives:

```json
{
  "$schema": "https://ui.shadcn.com/schema.json",
  "style": "new-york",
  "rsc": false,
  "tsx": true,
  "aliases": {
    "components": "@your-org/ui/components",
    "ui": "@your-org/ui/components/ui",
    "hooks": "@your-org/ui/hooks",
    "lib": "@your-org/ui/lib"
  },
  "tailwind": {
    "config": "",
    "css": "src/globals.css",
    "baseColor": "neutral",
    "cssVariables": true
  }
}
```

**Key decisions:**
- `rsc: false` - The UI package is consumed by apps; apps decide RSC boundaries
- `aliases` use the `@your-org/ui/*` paths matching package.json exports
- `tailwind.config` is empty string for Tailwind v4 (CSS-based config, no JS config file)
- `tailwind.css` points to the package's `globals.css` where theme variables live

---

## components.json for apps/web-app/

Apps that consume the shared UI package can optionally have their own `components.json` for app-specific components. Most apps should NOT have this — install to `packages/ui/` instead.

Only create an app-level `components.json` if the app needs components that are truly app-specific and not shared:

```json
{
  "$schema": "https://ui.shadcn.com/schema.json",
  "style": "new-york",
  "rsc": true,
  "tsx": true,
  "aliases": {
    "components": "@/components",
    "ui": "@your-org/ui/components/ui",
    "hooks": "@your-org/ui/hooks",
    "lib": "@your-org/ui/lib"
  },
  "tailwind": {
    "config": "",
    "css": "src/app/globals.css",
    "baseColor": "neutral",
    "cssVariables": true
  }
}
```

**Key difference:** `rsc: true` — apps using Next.js App Router need RSC support. The `ui` alias still points to the shared package so generated code imports from there.

---

## Adding Components

Always install to the shared UI package, not to individual apps:

```bash
# CORRECT - install to shared package
pnpm dlx shadcn@latest add button --cwd packages/ui

# Add multiple at once
pnpm dlx shadcn@latest add button input dialog sheet --cwd packages/ui

# WRONG - npx (use pnpm dlx in pnpm monorepos)
npx shadcn@latest add button

# WRONG - installing to an app (install to packages/ui instead)
pnpm dlx shadcn@latest add button --cwd apps/web-app
```

**After adding a component:**
1. Verify the component landed in `packages/ui/src/components/ui/`
2. Promote any new Radix dependencies to the pnpm catalog in `pnpm-workspace.yaml`
3. Run `pnpm install` to update the lockfile
4. Export from `packages/ui/package.json` exports if not already covered by the `./components/ui/*` glob

---

## globals.css in the UI Package

The UI package owns the base theme. Place it at `packages/ui/src/globals.css`.

For the full `globals.css` template with OKLCH variables and semantic color categories, **Read** the react-ui skill's [patterns-guide.md globals.css Template](../../react-ui/references/patterns-guide.md#globalscss-template).

---

## Consuming App CSS Setup

Each app imports the shared theme and can layer on app-specific overrides:

```css
/* apps/web-app/src/app/globals.css */

/* Import the shared theme from the UI package */
@import '@your-org/ui/src/globals.css';

/* App-specific overrides (optional) */
@theme {
  --color-app-specific: oklch(0.7 0.15 200);
}
```

In `next.config.mjs`, ensure the UI package is transpiled:

```javascript
const nextConfig = {
  transpilePackages: ['@your-org/ui', '@your-org/contracts']
}
```

**Key principle:** Theme variables are defined once in `packages/ui/src/globals.css`. Apps import that file and only add overrides — never duplicate the full variable set.

---

## Tailwind v4 Notes

Tailwind v4 uses CSS-based configuration instead of `tailwind.config.js`:

- **No JS config file needed** — `components.json` has `tailwind.config: ""` (empty string)
- **`@theme` directive** in CSS replaces `theme.extend` in the old JS config
- **CSS `@import`** replaces the `content` array — Tailwind auto-discovers templates
- **OKLCH color format** is the default for new projects (better perceptual uniformity)

If the project still uses Tailwind v3 with a JS config, adjust `components.json` to point to it:

```json
{
  "tailwind": {
    "config": "tailwind.config.ts",
    "css": "src/globals.css"
  }
}
```
