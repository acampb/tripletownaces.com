# Advanced Patterns

Advanced patterns for specific situations. Reference these when encountering the described scenarios.

## Table of Contents

- [Navigation Transitions for Same-Route Param Changes](#navigation-transitions-for-same-route-param-changes)
- [SSR Prefetch Guidelines](#ssr-prefetch-guidelines)
- [Streaming Prefetch with useSuspenseQuery](#streaming-prefetch-with-usesuspensequery)
- [Next.js 15 Router Cache Behavior](#nextjs-15-router-cache-behavior)
- [Server → Client Component Serialization](#server--client-component-serialization)
- [Anti-Patterns](#anti-patterns)

---

## Navigation Transitions for Same-Route Param Changes

When URL search params change (date pickers, filters) on the same route, `loading.tsx` does NOT trigger. Use a Navigation Transition pattern:

**Setup:**

1. Add a `NavigationTransitionProvider` to your app shell
2. Use `<Link>` for **page tabs** (different routes) - gets automatic prefetching
3. Use `navigate()` from your transition hook for **all param changes** since these are same-route param changes

**In content components - use skeleton-only pattern:**

```typescript
import MyPageLoading from './loading'

const { isPending: isNavigating } = useNavigationTransition()

// Early return with skeleton - reuse the loading.tsx component
if (isNavigating || loading) {
  return <MyPageLoading />
}

// Render content without loading props - components stay simple
<MyChart data={data} />
```

**Why skeleton-only:**

- Components don't need `loading` props threaded through
- Single decision point for loading state at the top
- Reuses the `loading.tsx` skeleton already defined for the route
- Matches Next.js streaming model (content is all-or-nothing per route segment)

**Key principle:** Links for route changes (different paths, gets prefetching), `navigate()` for same-route param changes (dates, filters).

---

## SSR Prefetch Guidelines

**Prefetch all data server-side** - provides better initial render regardless of refresh interval. Real-time data just has shorter `refetchInterval` on the client.

**Use correct fetcher for each backend:**

When your app has multiple backends, ensure server and client fetchers match:

- **Server:** Direct API call from the server fetcher
- **Client:** Via API proxy route or client SDK

Never mix server/client fetchers across boundaries.

### Context-Dependent URL Params

When URL params need entity context to interpret correctly (e.g., `?range=7d` needs an entity's bounds for relative date calculations), use the "fetch one thing first" pattern:

```typescript
// page.tsx - fetch context first, then use for dependent calculations
export default async function EntityPage({ params, searchParams }: Props) {
  const queryClient = getQueryClient()
  const { id } = await params

  // Step 1: Prefetch the entity first
  await queryClient.prefetchQuery(entityDetailQuery(id))

  // Step 2: Read from cache to get bounds
  const entity = queryClient.getQueryData<Entity>(entityKeys.detail(id))

  // Step 3: Calculate date range with entity bounds
  const dateRange = calculateDateRange(
    await searchParams,
    entity ? { start: entity.startDate, end: entity.endDate } : undefined
  )

  // Step 4: Prefetch dependent queries with correct date range
  await queryClient.prefetchQuery(entityMetricsQuery(id, dateRange))

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <Content entityId={id} dateRange={dateRange} />
    </HydrationBoundary>
  )
}
```

**Key principle:** Keep URL format unchanged (`?range=7d`) for UI state, interpret on server with context.

### Documentation/Resource Pages Pattern

For in-app documentation, use route groups for different layouts:

```
app/
  (authenticated)/     # Main app with standard layout
  (docs)/              # Separate route group for docs
    layout.tsx         # DocsShell with sidebar
    resources/
      page.tsx
```

Key rules: no "Back to X" links when sidebar provides navigation, use URL-derived breadcrumbs, header search over sidebar search.

---

## Streaming Prefetch with useSuspenseQuery

An alternative to the standard `await prefetchQuery` + `useQuery` pattern. Available in TanStack Query v5.40+.

### How it works

Instead of awaiting prefetch on the server (which blocks rendering), you call `prefetchQuery` **without await**. The client uses `useSuspenseQuery` which suspends until data arrives via the stream:

```typescript
// page.tsx - note: NO await on prefetchQuery
export default async function MyFeaturePage() {
  const queryClient = getQueryClient()
  await getServerAuth(queryClient)

  // Start prefetch but don't wait for it
  queryClient.prefetchQuery(myFeatureListQuery())

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <Content />
    </HydrationBoundary>
  )
}
```

```typescript
// content.tsx - uses useSuspenseQuery instead of useQuery
'use client'

import { useSuspenseQuery } from '@tanstack/react-query'

export function Content() {
  // No need to handle loading/!data states - Suspense handles it
  const { data } = useSuspenseQuery(myFeatureListQuery())

  return (
    <>
      {/* Render with guaranteed data */}
    </>
  )
}
```

### Trade-offs

| Approach | TTFB | Loading UX | Code complexity |
|----------|------|------------|-----------------|
| `await` + `useQuery` (default) | Slower (waits for data) | No flash, instant content | Must handle `!data` |
| No-await + `useSuspenseQuery` | Faster (streams shell first) | Shows `loading.tsx` then content | Simpler content component |

### When to use

- **Default:** Use `await prefetchQuery` + `useQuery`. Simpler mental model, works everywhere.
- **Streaming:** Use no-await + `useSuspenseQuery` when TTFB matters more than instant content (large dashboards, slow APIs).

**Important:** If using `useSuspenseQuery`, your `loading.tsx` becomes the Suspense fallback. Ensure it provides a good skeleton.

---

## Next.js 15 Router Cache Behavior

Next.js 15 changed the default client-side router cache from `staleTime: 30s` to `staleTime: 0`. This means:

- **Every client-side navigation re-fetches the page** (no caching of previously visited routes)
- `loading.tsx` shows on every navigation, not just the first visit
- This change affects perceived performance when navigating between list and detail views

**Mitigation strategies:**
- The SSR + React Query pattern already mitigates this — data is in the QueryClient cache with its own `staleTime`, so the page re-renders but the query data comes from cache instantly
- For frequently revisited pages, React Query's client-side cache provides the smoothness that the router cache no longer does
- You can restore the old behavior with `staleTimes` in `next.config.js`, but the React Query approach is generally better for authenticated apps

---

## Server → Client Component Serialization

React components (icons, functions) cannot be passed as props from Server Components to Client Components — they aren't serializable:

```typescript
// ❌ WRONG - Icon is a function, can't serialize across the boundary
// Server Component
<ClientNav items={[{ icon: HomeIcon, label: 'Home' }]} />

// ✓ CORRECT - Options:
// 1. Make the parent a client component ('use client')
// 2. Pass icon as string identifier, resolve on the client
<ClientNav items={[{ iconKey: 'home', label: 'Home' }]} />
// 3. Pass icon as pre-rendered JSX children
<ClientNav>
  <NavItem icon={<HomeIcon className="size-4" />} label="Home" />
</ClientNav>
```

This applies to any non-serializable value: React components, functions, class instances, Symbols. Only plain objects, arrays, strings, numbers, and booleans can cross the boundary.

---

## Anti-Patterns

```typescript
// ❌ No HydrationBoundary (breaks streaming)
export default async function Page() {
  return <Content />
}

// ❌ Return null when loading (causes flash)
if (!data) return null

// ❌ useEffect for data fetching
useEffect(() => { fetch('/api/...').then(setData) }, [])

// ❌ Link to parent instead of tab
<Link href={`/items/${id}`}>  // Should be /items/${id}/overview

// ❌ Inline queries without key factory
useQuery({
  queryKey: ['my-feature', id],  // Should use myFeatureKeys.detail(id)
  queryFn: () => fetch(...)
})

// ❌ Wrong fetcher in wrong context
// In page.tsx (server):
import { myQuery } from './client'  // Should be from ./server

// In content.tsx (client):
import { myQuery } from './server'  // Should be from ./client

// ❌ @header/page.tsx instead of default.tsx
// page.tsx only matches exact route, default.tsx matches all children

// ❌ Missing error.tsx (unhandled errors crash the whole page)
// Add error.tsx to catch errors per route segment

// ❌ Returning null in page.tsx when entity not found
if (!data) return null  // Should call notFound() to show not-found.tsx

// ❌ new QueryClient() in every page.tsx
const queryClient = new QueryClient()  // Should use getQueryClient() singleton

// ❌ DEPRECATED: Simple layout pattern without @header slot
// [id]/layout.tsx + layout-content.tsx WITHOUT a @header parallel route
// causes wrong loading states: Next.js shows the parent route's
// loading.tsx (e.g., DataTable skeleton) instead of the detail skeleton.
// Always use @header parallel route slot for detail pages.
```
