# File Structure

Deterministic rules for where files go in a Next.js App Router project using the SSR + React Query pattern.

## Table of Contents

- [Core Principle](#core-principle)
- [File Placement Rules](#file-placement-rules)
- [List Page Structure](#list-page-structure)
- [Detail Page Structure (Parallel Routes)](#detail-page-structure-parallel-routes)
- [Query Layer Structure](#query-layer-structure)
- [Domain Logic Structure](#domain-logic-structure)
- [Feature Components Structure](#feature-components-structure)
- [Decision Flowchart](#decision-flowchart)

---

## Core Principle

**The app router folder hierarchy is for ROUTING ONLY.** Only these files belong in `app/` folders:

| File | Purpose | Always present? |
|------|---------|-----------------|
| `page.tsx` | Server Component: SSR, prefetch, HydrationBoundary | Yes |
| `content.tsx` | Client Component: useQuery, renders UI | Yes |
| `loading.tsx` | Skeleton matching content structure | Yes |
| `layout.tsx` | Parallel routes layout (detail pages) | Detail pages only |
| `default.tsx` | Default slot content (@header, redirect) | Parallel routes only |
| `error.tsx` | Client Component: error boundary with reset | Recommended |
| `not-found.tsx` | 404 UI when `notFound()` is called | Detail pages |

**Everything else** goes in `lib/` or `components/`:
- Query logic → `lib/queries/{domain}/`
- Domain helpers/types → `lib/domain/{feature}/`
- Reusable feature components → `components/{feature}/`
- Shared UI components → shared UI package

---

## File Placement Rules

### Rule 1: No custom components in app router folders

```
# WRONG - component created in the app router folder
app/(authenticated)/products/[id]/overview/
  page.tsx
  content.tsx
  loading.tsx
  product-stats-card.tsx      # ❌ Does not belong here

# CORRECT - component in feature components folder
components/products/
  product-stats-card.tsx      # ✓ Reusable feature component

app/(authenticated)/products/[id]/overview/
  page.tsx
  content.tsx
  loading.tsx
```

### Rule 2: Sheets and dialogs go in components/{feature}/sheets/

```
# WRONG - sheet in the app router folder
app/(authenticated)/products/[id]/overview/
  edit-product-sheet.tsx      # ❌

# CORRECT - sheet in feature components
components/products/sheets/
  edit-product-sheet.tsx      # ✓
```

### Rule 3: content.tsx is the ONLY client component in app/ folders

`content.tsx` is the bridge between the server (page.tsx) and the UI. It uses `useQuery` to read from the hydrated cache and renders the UI. No other client components should live alongside it in the app router.

### Rule 4: loading.tsx must mirror content.tsx structure

The skeleton in `loading.tsx` should match the DOM structure of `content.tsx`. If content renders a PageHeader + DataTable, the skeleton renders PageHeaderSkeleton + DataTableSkeleton with matching layout.

---

## List Page Structure

```
app/(authenticated)/{feature}/
  page.tsx              # Server: prefetch list query → HydrationBoundary
  content.tsx           # Client: useQuery(listQuery) → renders table/list
  loading.tsx           # Skeleton: PageHeaderSkeleton + DataTableSkeleton
```

**page.tsx** responsibilities:
1. Create fresh QueryClient
2. Call `getServerAuth(queryClient)` to populate auth cache
3. Prefetch list data with `queryClient.prefetchQuery(listQuery())`
4. Wrap content in `<HydrationBoundary state={dehydrate(queryClient)}>`

**content.tsx** responsibilities:
1. `'use client'` directive
2. `useQuery(listQuery())` from client fetcher
3. Return skeleton if `!data` (never null)
4. Render UI with data

---

## Detail Page Structure (Parallel Routes)

```
app/(authenticated)/{feature}/[id]/
  layout.tsx            # Renders {header} slot + {children}
  default.tsx           # Redirect to default tab (e.g., /overview)

  @header/
    default.tsx         # Server: prefetch detail query → HydrationBoundary
    content.tsx         # Client: useQuery(detailQuery) → PageHeader + tabs
    loading.tsx         # Skeleton: layout skeleton from lib/domain/

  {tab-name}/           # e.g., overview/, analytics/, settings/
    page.tsx            # Server: prefetch tab-specific data → HydrationBoundary
    content.tsx         # Client: useQuery(tabQuery) → tab content
    loading.tsx         # Skeleton: tab-specific skeleton
```

**Why parallel routes (@header)?**
- Header and tabs load independently
- Tab navigation doesn't reload the header
- Correct loading states during list-to-detail transition
- Each route segment controls its own loading UI

**Critical rules:**
- `@header` uses `default.tsx`, NOT `page.tsx` (default.tsx renders for ALL child routes)
- `[id]/default.tsx` redirects to the default tab (e.g., `redirect(\`/feature/${id}/overview\`)`)
- Tab links must point to full tab path (e.g., `/products/123/overview`), never the parent

---

## Query Layer Structure

```
lib/queries/{domain}/
  keys.ts               # Query key factory (shared between server and client)
  server.ts             # Server-side fetchers (serverGet, cookie forwarding)
  client.ts             # Client-side fetchers (api.get, credentials: include)
  mutations.ts          # Mutation factories (client API only, cache invalidation)
```

**One domain folder per data entity.** Domain folders match your contracts package organization:

```
lib/queries/
  auth/                 # Auth profile queries
    keys.ts
    server.ts
    client.ts
  products/             # Product CRUD queries + mutations
    keys.ts
    server.ts
    client.ts
    mutations.ts
  users/                # User queries + mutations
    keys.ts
    server.ts
    client.ts
    mutations.ts
```

**Rules:**
- `page.tsx` imports from `./server`, `content.tsx` imports from `./client`. Same keys, different fetchers.
- `mutations.ts` uses client API only — mutations run in the browser, never during SSR.

---

## Domain Logic Structure

```
lib/domain/{feature}/
  layout-skeleton.tsx   # Shared skeleton for detail page layout
  types.ts              # Feature-specific types (if not in contracts)
  utils.ts              # Feature-specific helpers
  constants.ts          # Feature-specific constants
```

**When to use `lib/domain/` vs shared packages:**
- Types shared across frontend and backend → `@your-org/contracts`
- Types only used in one app → `lib/domain/{feature}/types.ts`
- Layout skeletons (compose pattern skeletons) → `lib/domain/{feature}/layout-skeleton.tsx`

---

## Feature Components Structure

```
components/{feature}/
  {component}.tsx       # Reusable components for this feature
  sheets/               # Sheet components
    edit-{entity}-sheet.tsx
    create-{entity}-sheet.tsx
  dialogs/              # Dialog components
    confirm-delete-dialog.tsx
```

**When does a component go here vs inline in content.tsx?**
- Used in multiple places → `components/{feature}/`
- Complex enough to warrant its own file (> 80 lines) → `components/{feature}/`
- Simple, used once → inline in `content.tsx` is fine

---

## Decision Flowchart

```
Creating a new file? Where does it go?

Is it a route file (page, content, loading, layout, default, error, not-found)?
  → YES → app/(authenticated)/{feature}/...

Is it a query (keys, server fetcher, client fetcher)?
  → YES → lib/queries/{domain}/

Is it a mutation (create, update, delete)?
  → YES → lib/queries/{domain}/mutations.ts

Is it a layout skeleton or feature-specific helper?
  → YES → lib/domain/{feature}/

Is it a shared type used across frontend and backend?
  → YES → @your-org/contracts package

Is it a reusable component for this feature?
  → YES → components/{feature}/

Is it a sheet or dialog?
  → YES → components/{feature}/sheets/ or components/{feature}/dialogs/

Is it a UI primitive (Button, Input, DataTable)?
  → YES → @your-org/ui package
```
