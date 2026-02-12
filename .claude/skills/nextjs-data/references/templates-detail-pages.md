# Detail Page Templates

Code templates for detail pages using parallel routes, error handling, and layout skeletons.

Query layer templates and list page templates are in templates.md.

## Table of Contents

- [Detail Page Templates (Parallel Routes)](#detail-page-templates-parallel-routes)
- [Error and Not-Found Templates](#error-and-not-found-templates)
- [Layout Skeleton Pattern](#layout-skeleton-pattern)

---

## Detail Page Templates (Parallel Routes)

### layout.tsx

```typescript
// app/(authenticated)/{feature}/[id]/layout.tsx
import { Suspense } from 'react'

import { MyFeatureLayoutSkeleton } from '@/lib/domain/my-feature/layout-skeleton'

interface LayoutProps {
  children: React.ReactNode
  header: React.ReactNode
  params: Promise<{ id: string }>
}

export default function MyFeatureLayout({ children, header }: LayoutProps) {
  return (
    <>
      <Suspense fallback={<MyFeatureLayoutSkeleton />}>{header}</Suspense>
      {children}
    </>
  )
}
```

### [id]/default.tsx (redirect to default tab)

```typescript
// app/(authenticated)/{feature}/[id]/default.tsx
import { redirect } from 'next/navigation'

interface Props {
  params: Promise<{ id: string }>
}

export default async function DefaultPage({ params }: Props) {
  const { id } = await params
  redirect(`/my-feature/${id}/overview`)
}
```

### @header/default.tsx

```typescript
// app/(authenticated)/{feature}/[id]/@header/default.tsx
import { HydrationBoundary, dehydrate } from '@tanstack/react-query'

import { getServerAuth } from '@/lib/auth/server'
import { getQueryClient } from '@/lib/query-client'
import { myFeatureDetailQuery } from '@/lib/queries/my-feature/server'

import { HeaderContent } from './content'

interface Props {
  params: Promise<{ id: string }>
}

export default async function HeaderDefault({ params }: Props) {
  const { id } = await params
  const queryClient = getQueryClient()

  await getServerAuth(queryClient)
  await queryClient.prefetchQuery(myFeatureDetailQuery(id))

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <HeaderContent id={id} />
    </HydrationBoundary>
  )
}
```

### @header/content.tsx

```typescript
// app/(authenticated)/{feature}/[id]/@header/content.tsx
'use client'

import { useQuery } from '@tanstack/react-query'
import { useMemo } from 'react'
import { usePathname } from 'next/navigation'
import Link from 'next/link'

import { MyFeatureLayoutSkeleton } from '@/lib/domain/my-feature/layout-skeleton'
import { myFeatureDetailQuery } from '@/lib/queries/my-feature/client'

interface Props {
  id: string
}

export function HeaderContent({ id }: Props) {
  const pathname = usePathname()

  const activeTab = useMemo(() => {
    const segments = pathname.split('/')
    return segments[segments.length - 1] || 'overview'
  }, [pathname])

  const { data, isLoading, error } = useQuery(myFeatureDetailQuery(id))

  if (error) return <ErrorState error={error} title="Failed to load data" />
  if (isLoading || !data) return <MyFeatureLayoutSkeleton />

  return (
    <>
      {/* PageHeader with entity info */}
      {/* Tab navigation with Link to each tab route */}
    </>
  )
}
```

### @header/loading.tsx

```typescript
// app/(authenticated)/{feature}/[id]/@header/loading.tsx
import { MyFeatureLayoutSkeleton } from '@/lib/domain/my-feature/layout-skeleton'

export default function HeaderLoading() {
  return <MyFeatureLayoutSkeleton />
}
```

### Tab page.tsx

```typescript
// app/(authenticated)/{feature}/[id]/{tab}/page.tsx
import { HydrationBoundary, dehydrate } from '@tanstack/react-query'

import type { Metadata } from 'next'

import { getServerAuth } from '@/lib/auth/server'
import { getQueryClient } from '@/lib/query-client'
import {
  myFeatureDetailQuery,
  myFeatureOverviewQuery
} from '@/lib/queries/my-feature/server'

import { OverviewContent } from './content'

interface Props {
  params: Promise<{ id: string }>
}

// Dynamic metadata for detail pages (use generateMetadata, not static metadata)
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params
  const queryClient = getQueryClient()
  const data = queryClient.getQueryData(myFeatureDetailQuery(id).queryKey)
  return { title: data?.name ?? 'Overview' }
}

export default async function OverviewPage({ params }: Props) {
  const { id } = await params
  const queryClient = getQueryClient()

  await getServerAuth(queryClient)

  // Parallel prefetch when page needs multiple queries
  await Promise.all([
    queryClient.prefetchQuery(myFeatureDetailQuery(id)),
    queryClient.prefetchQuery(myFeatureOverviewQuery(id))
  ])

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <OverviewContent id={id} />
    </HydrationBoundary>
  )
}
```

**Notes on `generateMetadata`:**
- Use static `export const metadata` for list pages with fixed titles
- Use `export async function generateMetadata` for detail pages where title depends on data
- Read from QueryClient cache when possible (data may already be prefetched by a sibling route)
- `generateMetadata` with `await params` is required in Next.js 15+ (params is a Promise)

---

## Error and Not-Found Templates

### error.tsx

Every route segment should have an `error.tsx` to catch rendering and data-fetching errors gracefully.

```typescript
// app/(authenticated)/{feature}/error.tsx
'use client'

import { useEffect } from 'react'

interface Props {
  error: Error & { digest?: string }
  reset: () => void
}

export default function MyFeatureError({ error, reset }: Props) {
  useEffect(() => {
    console.error('[MyFeature]', error)
  }, [error])

  return (
    <div>
      <h2>Something went wrong</h2>
      <p>{error.message}</p>
      <button onClick={reset}>Try again</button>
    </div>
  )
}
```

**Key behaviors:**
- `error.tsx` is always a Client Component (`'use client'`)
- `reset()` re-renders the route segment, retrying queries
- Replace the placeholder UI with your project's ErrorState component
- The `digest` property is a server-side error hash (useful for logging, not for display)

### notFound() in page.tsx

For detail pages, call `notFound()` when the entity doesn't exist:

```typescript
// In a detail page.tsx or @header/default.tsx
import { notFound } from 'next/navigation'

export default async function MyFeatureDetailPage({ params }: Props) {
  const { id } = await params
  const queryClient = getQueryClient()

  await getServerAuth(queryClient)
  await queryClient.prefetchQuery(myFeatureDetailQuery(id))

  // Check if entity exists
  const data = queryClient.getQueryData(myFeatureDetailQuery(id).queryKey)
  if (!data) notFound()

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <Content id={id} />
    </HydrationBoundary>
  )
}
```

### not-found.tsx

```typescript
// app/(authenticated)/{feature}/[id]/not-found.tsx
import Link from 'next/link'

export default function MyFeatureNotFound() {
  return (
    <div>
      <h2>Not Found</h2>
      <p>The requested item could not be found.</p>
      <Link href="/my-feature">Back to list</Link>
    </div>
  )
}
```

**When to use `notFound()` vs error handling:**
- `notFound()` — entity doesn't exist (404). Shows `not-found.tsx`.
- `error.tsx` — unexpected errors (500). Shows error boundary with retry.
- Client-side `!data` after SSR — show skeleton (data may still be loading via client refetch).

---

## Layout Skeleton Pattern

For detail pages, create a shared layout skeleton in `lib/domain/{feature}/layout-skeleton.tsx`:

```typescript
// lib/domain/{feature}/layout-skeleton.tsx
export function MyFeatureLayoutSkeleton() {
  return (
    <>
      {/* Compose pattern skeletons from your UI package */}
      {/* PageHeaderSkeleton + PageNavTabsSkeleton, etc. */}
    </>
  )
}
```

**Key principle:** Layout skeletons compose pattern skeletons from your UI package. Never build skeletons from raw `<Skeleton>` elements.

**Used in:**
- `@header/loading.tsx` - while header loads
- `@header/content.tsx` - fallback when `!data`
- `loading.tsx` at the layout route level
