# Page Templates

Code templates for Next.js pages following the SSR + HydrationBoundary + React Query pattern.

## Table of Contents

- [getQueryClient Singleton](#getqueryclient-singleton)
- [Query Layer Templates](#query-layer-templates)
- [Mutation Templates](#mutation-templates)
- [List Page Templates](#list-page-templates)

Detail page templates (parallel routes, error handling, skeletons) are in templates-detail-pages.md.

---

## getQueryClient Singleton

All `page.tsx` files use a shared `getQueryClient` function instead of `new QueryClient()`. This uses React's `cache()` to create one QueryClient per server request:

```typescript
// lib/query-client.ts
import { QueryClient } from '@tanstack/react-query'
import { cache } from 'react'

export const getQueryClient = cache(
  () =>
    new QueryClient({
      defaultOptions: {
        queries: {
          staleTime: 60 * 1000
        }
      }
    })
)
```

**Why a singleton?**
- `cache()` deduplicates within a single server request (request-scoped)
- Multiple `page.tsx` files in parallel routes share the same QueryClient
- Prevents duplicate prefetch calls when header and tab both need the same data
- Safe for concurrent requests — each request gets its own instance via `cache()`

**Usage:** `const queryClient = getQueryClient()` in every `page.tsx` and `default.tsx`.

---

## Query Layer Templates

### keys.ts

```typescript
// lib/queries/{domain}/keys.ts
export const myFeatureKeys = {
  all: ['my-feature'] as const,
  lists: () => [...myFeatureKeys.all, 'list'] as const,
  list: (filters?: MyFilters) => [...myFeatureKeys.lists(), filters] as const,
  details: () => [...myFeatureKeys.all, 'detail'] as const,
  detail: (id: string) => [...myFeatureKeys.details(), id] as const
}
```

**Extending keys for sub-resources:**
```typescript
export const myFeatureKeys = {
  // ... base keys above
  comments: (id: string) => [...myFeatureKeys.detail(id), 'comments'] as const,
  history: (id: string) => [...myFeatureKeys.detail(id), 'history'] as const,
  activity: (id: string) => [...myFeatureKeys.detail(id), 'activity'] as const
}
```

### server.ts

```typescript
// lib/queries/{domain}/server.ts
import { queryOptions } from '@tanstack/react-query'

import type { MyFeature } from '@your-org/contracts'

import { serverGet } from '@/lib/api/server'
import { StaleTime } from '@/lib/constants'

import { myFeatureKeys } from './keys'

export function myFeatureListQuery() {
  return queryOptions({
    queryKey: myFeatureKeys.list(),
    queryFn: () => serverGet<MyFeature[]>('/my-feature'),
    staleTime: StaleTime.LIST
  })
}

export function myFeatureDetailQuery(id: string) {
  return queryOptions({
    queryKey: myFeatureKeys.detail(id),
    queryFn: () => serverGet<MyFeature>(`/my-feature/${id}`),
    staleTime: StaleTime.DETAIL
  })
}
```

### client.ts

```typescript
// lib/queries/{domain}/client.ts
import { queryOptions } from '@tanstack/react-query'

import type { MyFeature } from '@your-org/contracts'

import { api } from '@/lib/api/client'
import { StaleTime } from '@/lib/constants'

import { myFeatureKeys } from './keys'

export function myFeatureListQuery() {
  return queryOptions({
    queryKey: myFeatureKeys.list(),
    queryFn: () => api.get<MyFeature[]>('/my-feature'),
    staleTime: StaleTime.LIST
  })
}

export function myFeatureDetailQuery(id: string) {
  return queryOptions({
    queryKey: myFeatureKeys.detail(id),
    queryFn: () => api.get<MyFeature>(`/my-feature/${id}`),
    staleTime: StaleTime.DETAIL
  })
}
```

**Key principle:** Same `queryKey`, different `queryFn`. This is what makes SSR → client hydration seamless.

---

## Mutation Templates

Mutations handle create, update, and delete operations. They use the client API only (mutations run in the browser, not during SSR).

### mutations.ts

```typescript
// lib/queries/{domain}/mutations.ts
import { mutationOptions, type QueryClient } from '@tanstack/react-query'

import type { CreateMyFeature, MyFeature } from '@your-org/contracts'

import { api } from '@/lib/api/client'

import { myFeatureKeys } from './keys'

export function createMyFeatureMutation(queryClient: QueryClient) {
  return mutationOptions({
    mutationFn: (data: CreateMyFeature) =>
      api.post<MyFeature>('/my-feature', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: myFeatureKeys.lists() })
    }
  })
}

export function updateMyFeatureMutation(queryClient: QueryClient) {
  return mutationOptions({
    mutationFn: ({ id, ...data }: UpdateMyFeature & { id: string }) =>
      api.patch<MyFeature>(`/my-feature/${id}`, data),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: myFeatureKeys.detail(variables.id)
      })
      queryClient.invalidateQueries({ queryKey: myFeatureKeys.lists() })
    }
  })
}

export function deleteMyFeatureMutation(queryClient: QueryClient) {
  return mutationOptions({
    mutationFn: (id: string) => api.delete(`/my-feature/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: myFeatureKeys.lists() })
    }
  })
}
```

### Usage in content.tsx

```typescript
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { createMyFeatureMutation } from '@/lib/queries/my-feature/mutations'

export function Content() {
  const queryClient = useQueryClient()
  const createMutation = useMutation(createMyFeatureMutation(queryClient))

  const handleCreate = (data: CreateMyFeature) => {
    createMutation.mutate(data, {
      onSuccess: () => {
        // Close sheet, show toast, etc.
      }
    })
  }
}
```

**Key principles:**
- `mutationOptions()` factory (like `queryOptions()` for queries) enables type-safe reuse
- Pass `queryClient` to mutation factories for `invalidateQueries` access
- Invalidate related queries in `onSuccess` — lists when creating/deleting, detail + lists when updating
- Per-call callbacks (`onSuccess` in `.mutate()`) handle UI concerns (toasts, sheet closing)
- Mutations file uses client API only — mutations never run on the server

---

## List Page Templates

### page.tsx (Server)

```typescript
// app/(authenticated)/{feature}/page.tsx
import { HydrationBoundary, dehydrate } from '@tanstack/react-query'

import type { Metadata } from 'next'

import { getServerAuth } from '@/lib/auth/server'
import { getQueryClient } from '@/lib/query-client'
import { myFeatureListQuery } from '@/lib/queries/my-feature/server'

import { Content } from './content'

export const metadata: Metadata = {
  title: 'My Feature'
}

export default async function MyFeaturePage() {
  const queryClient = getQueryClient()

  await getServerAuth(queryClient)
  await queryClient.prefetchQuery(myFeatureListQuery())

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <Content />
    </HydrationBoundary>
  )
}
```

### content.tsx (Client)

```typescript
// app/(authenticated)/{feature}/content.tsx
'use client'

import { useQuery } from '@tanstack/react-query'

import { myFeatureListQuery } from '@/lib/queries/my-feature/client'

import { MyFeatureListSkeleton } from './loading'

export function Content() {
  const { data, isLoading, error } = useQuery(myFeatureListQuery())

  if (error) return <ErrorState error={error} title="Failed to load data" />
  if (isLoading || !data) return <MyFeatureListSkeleton />

  return (
    <>
      {/* PageHeader, DataTable, etc. */}
    </>
  )
}
```

### loading.tsx

```typescript
// app/(authenticated)/{feature}/loading.tsx
export { MyFeatureLoading as MyFeatureListSkeleton }

export default function MyFeatureLoading() {
  return (
    <>
      {/* Skeleton matching content.tsx structure */}
      {/* Use pattern skeletons from your UI package */}
    </>
  )
}
```
