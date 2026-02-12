# Auth & API Client Patterns

Server-side authentication and dual API client patterns for Next.js App Router with React Query.

## Table of Contents

- [Overview](#overview)
- [getServerAuth Pattern](#getserverauth-pattern)
- [Server API Client (serverGet)](#server-api-client-serverget)
- [Client API Client (api.get)](#client-api-client-apiget)
- [StaleTime Constants](#staletime-constants)
- [How They Work Together](#how-they-work-together)

---

## Overview

The dual fetcher architecture separates server-side and client-side data fetching:

| Concern | Server (page.tsx) | Client (content.tsx) |
|---------|-------------------|----------------------|
| **Auth** | `getServerAuth(queryClient)` | Automatic (cookie in browser) |
| **Fetcher** | `serverGet<T>(endpoint)` | `api.get<T>(endpoint)` |
| **Cookie handling** | Manual forwarding via `cookies()` | `credentials: 'include'` |
| **401 behavior** | Returns null (caller redirects) | Redirects to /login with return URL |
| **Caching** | `cache: 'no-store'` (authenticated data) | Browser manages |
| **Import from** | `lib/queries/{domain}/server` | `lib/queries/{domain}/client` |

---

## Why Per-Page Auth (Defense in Depth)

This skill uses per-page `getServerAuth()` instead of middleware-only authentication. This is deliberate:

- **Middleware can be bypassed.** A 2025 Next.js vulnerability (CVE-2025-29927) allowed attackers to skip middleware entirely via header manipulation. Per-page auth is unaffected.
- **Defense in depth.** Even if middleware runs correctly, checking auth in each `page.tsx` ensures no page accidentally renders without authentication.
- **QueryClient integration.** `getServerAuth()` populates the auth profile in the QueryClient cache, which the client reads via hydration — middleware can't do this.

**Rule:** Always call `getServerAuth(queryClient)` in every `page.tsx`, even if middleware also checks auth.

---

## getServerAuth Pattern

Server-side auth that populates the QueryClient cache and redirects if unauthenticated.

```typescript
// lib/auth/server.ts
import type { QueryClient } from '@tanstack/react-query'
import { redirect } from 'next/navigation'

import type { UserProfile } from '@your-org/contracts'

import { authKeys } from '@/lib/queries/auth/keys'
import { authProfileQuery } from '@/lib/queries/auth/server'

export async function getServerAuth(
  queryClient: QueryClient
): Promise<ServerAuthContext> {
  // 1. Prefetch profile (populates cache for client hydration)
  await queryClient.prefetchQuery(authProfileQuery())

  // 2. Read from cache
  const profile = queryClient.getQueryData<UserProfile>(authKeys.profile())

  // 3. Redirect if not authenticated
  if (!profile) {
    redirect('/login')
  }

  // 4. Return typed auth context
  return {
    user: {
      id: profile.id,
      name: profile.name,
      email: profile.email
    }
  }
}
```

**Key behaviors:**
- Uses `prefetchQuery` (not `fetchQuery`) so it populates the cache silently
- Reads from cache after prefetch to check auth state
- Redirects with `redirect()` from `next/navigation` (not a return value)
- The profile is in the QueryClient cache, so the client's `useQuery(authProfileQuery())` gets it instantly via hydration
- Call this FIRST in every `page.tsx` before other prefetches

**Usage in page.tsx:**
```typescript
export default async function MyPage() {
  const queryClient = getQueryClient()

  // Auth first - redirects if not logged in
  const auth = await getServerAuth(queryClient)

  // Then prefetch page data (can use auth context if needed)
  await queryClient.prefetchQuery(myDataQuery())

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <Content />
    </HydrationBoundary>
  )
}
```

**Note:** Use `getQueryClient()` (singleton via `cache()`) instead of `new QueryClient()`. The singleton implementation is in `lib/query-client.ts` (documented in templates.md, loaded by SKILL.md).

---

## Server API Client (serverGet)

Server-side fetch wrapper that forwards auth cookies from the request.

```typescript
// lib/api/server.ts
import { cookies } from 'next/headers'

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000'
const AUTH_COOKIE_NAME = 'your_auth_token'

export async function serverGet<T>(endpoint: string): Promise<T | null> {
  try {
    const cookieStore = await cookies()
    const authToken = cookieStore.get(AUTH_COOKIE_NAME)

    const headers: HeadersInit = {
      'Content-Type': 'application/json'
    }

    if (authToken) {
      headers['Cookie'] = `${AUTH_COOKIE_NAME}=${authToken.value}`
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: 'GET',
      headers,
      cache: 'no-store'
    })

    if (!response.ok) {
      if (response.status === 401 || response.status === 403) {
        return null
      }
      throw new Error(`API error: ${response.status}`)
    }

    return response.json() as Promise<T>
  } catch (error) {
    console.error(`[ServerAPI] ${endpoint}:`, error)
    return null
  }
}
```

**Key behaviors:**
- Returns `T | null` (never throws for auth errors)
- 401/403 returns null instead of redirecting (avoids `redirect()` inside try/catch issues)
- `cache: 'no-store'` for authenticated requests (Next.js fetch caching is per-user-unsafe)
- Cookie forwarding is manual because Server Components don't have browser cookie context
- Errors are logged server-side and return null for graceful client fallback

**Why null on error?** The React Query `prefetchQuery` in `page.tsx` will cache `null`. The client's `useQuery` will see `!data` and show a skeleton, then refetch via the client fetcher. This provides graceful degradation.

---

## Client API Client (api.get)

Browser-side fetch wrapper with automatic cookie inclusion and 401 redirect.

```typescript
// lib/api/client.ts
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000'

async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers
    },
    credentials: 'include'
  })

  if (!response.ok) {
    // 401: redirect to login with return URL
    if (response.status === 401 && typeof window !== 'undefined') {
      const currentPath = window.location.pathname + window.location.search
      if (!currentPath.startsWith('/login')) {
        const loginUrl = new URL('/login', window.location.origin)
        loginUrl.searchParams.set('redirect', currentPath)
        window.location.href = loginUrl.toString()
        throw new Error('Session expired. Redirecting to login...')
      }
    }
    throw new Error(`API error: ${response.status}`)
  }

  if (response.status === 204) return undefined as T
  return response.json() as Promise<T>
}

export const api = {
  get<T>(endpoint: string): Promise<T> {
    return request<T>(endpoint, { method: 'GET' })
  },
  post<T>(endpoint: string, body?: unknown): Promise<T> {
    return request<T>(endpoint, {
      method: 'POST',
      body: body ? JSON.stringify(body) : undefined
    })
  },
  put<T>(endpoint: string, body?: unknown): Promise<T> {
    return request<T>(endpoint, {
      method: 'PUT',
      body: body ? JSON.stringify(body) : undefined
    })
  },
  patch<T>(endpoint: string, body?: unknown): Promise<T> {
    return request<T>(endpoint, {
      method: 'PATCH',
      body: body ? JSON.stringify(body) : undefined
    })
  },
  delete<T>(endpoint: string): Promise<T> {
    return request<T>(endpoint, { method: 'DELETE' })
  }
}
```

**Key behaviors:**
- `credentials: 'include'` sends auth cookies automatically
- 401 redirects to `/login?redirect={currentPath}` for seamless return after login
- Throws on error (React Query catches and exposes via `error` state)
- Provides all HTTP methods (get, post, put, patch, delete)

---

## StaleTime Constants

Centralized stale time values prevent inconsistent caching across queries.

```typescript
// lib/constants.ts
export const StaleTime = {
  /** List queries - refetch on focus after 30s */
  LIST: 30 * 1000,
  /** Detail queries - refetch on focus after 60s */
  DETAIL: 60 * 1000,
  /** Auth profile - refetch on focus after 5min */
  AUTH: 5 * 60 * 1000,
  /** Static data (config, enums) - refetch after 10min */
  STATIC: 10 * 60 * 1000,
  /** Real-time data - always stale */
  REALTIME: 0
} as const
```

**Usage in query definitions:**
```typescript
export function productsListQuery() {
  return queryOptions({
    queryKey: productsKeys.list(),
    queryFn: () => api.get<Product[]>('/products'),
    staleTime: StaleTime.LIST
  })
}
```

---

## How They Work Together

Full request lifecycle for a list page:

```
1. User navigates to /products
2. Next.js renders page.tsx (Server Component)
3. page.tsx:
   a. Creates QueryClient
   b. getServerAuth(queryClient)
      → serverGet('/auth/profile') with forwarded cookies
      → Profile cached in QueryClient
      → If null → redirect('/login')
   c. prefetchQuery(productsListQuery())
      → serverGet('/products') with forwarded cookies
      → List cached in QueryClient
   d. Returns <HydrationBoundary state={dehydrate(queryClient)}>
      → Serializes cache to HTML

4. Browser receives HTML with embedded cache
5. content.tsx hydrates:
   a. useQuery(productsListQuery()) → reads from hydrated cache (instant)
   b. Renders table with data
   c. After staleTime expires, refetches via api.get('/products')
      → credentials: 'include' sends cookie automatically
      → If 401 → redirects to /login with return URL
```

**Customization checklist:**
- [ ] Replace `your_auth_token` with your actual auth cookie name
- [ ] Replace `@your-org/contracts` with your actual package scope
- [ ] Adjust `API_BASE_URL` default for your backend
- [ ] Add timeout/abort handling to serverGet if needed
- [ ] Add error body parsing if your API returns structured errors
- [ ] Extend `api` client with interceptors if needed
