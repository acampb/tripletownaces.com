# Audit Patterns

Detailed audit workflows and checklists for `/nextjs-data review` and `/nextjs-data audit-all`.

## Table of Contents

- [Review Checklist](#review-checklist)
- [Review Output Format](#review-output-format)
- [Audit-All Workflow](#audit-all-workflow)
- [Upgrade Workflow](#upgrade-workflow)

---

## Review Checklist

```
SSR HYDRATION
  [ ] Every page.tsx has HydrationBoundary
  [ ] prefetchQuery called before dehydrate
  [ ] Uses getQueryClient() singleton (not new QueryClient())
  [ ] getServerAuth called before data prefetches
  [ ] Multiple prefetches use Promise.all for parallel fetching

CLIENT COMPONENTS
  [ ] content.tsx has 'use client' directive
  [ ] useQuery used (not fetch/useEffect)
  [ ] Returns skeleton when !data (not null)
  [ ] Uses client query (client fetcher, not server fetcher)

QUERY STRUCTURE
  [ ] keys.ts exists with key factory
  [ ] server.ts uses serverGet fetcher
  [ ] client.ts uses api.get fetcher
  [ ] Same queryKey in both server and client
  [ ] StaleTime constants used
  [ ] mutations.ts exists if feature has create/update/delete
  [ ] Mutations use mutationOptions() factory with invalidateQueries

FILE STRUCTURE
  [ ] No custom components in app router folders
  [ ] Sheets/dialogs in components/{feature}/sheets/
  [ ] Query files in lib/queries/{domain}/
  [ ] Layout skeletons in lib/domain/{feature}/
  [ ] Types in @your-org/contracts (if shared) or lib/domain/{feature}/types.ts

ROUTING
  [ ] Links go to tab routes, not parent
  [ ] @header uses default.tsx (not page.tsx)
  [ ] detail/[id]/default.tsx redirects to default tab

ERROR HANDLING
  [ ] error.tsx exists for route segments
  [ ] Detail pages call notFound() when entity is null
  [ ] not-found.tsx exists for detail pages ([id]/)
  [ ] error.tsx uses 'use client' and accepts reset prop

LOADING STATES
  [ ] loading.tsx exists for every page.tsx
  [ ] Skeleton structure mirrors content structure
  [ ] Uses pattern skeletons from your UI package
  [ ] Layout skeleton exists for detail pages

AUTH/API
  [ ] Server fetchers forward cookies via cookies()
  [ ] Client fetchers use credentials: 'include'
  [ ] 401 handling: server returns null, client redirects
  [ ] Auth cookie name matches backend
```

## Review Output Format

```markdown
## Pages Review: {feature}

### Issues Found

#### SSR Hydration (2)

- `page.tsx:15` - Missing HydrationBoundary
- `overview/page.tsx:8` - No prefetchQuery call

**Fix:** Wrap content in HydrationBoundary, add prefetchQuery

### Summary

- Critical: 2 (SSR hydration)
- Warning: 2 (query pattern, loading)

**Suggested next step:** Fix SSR hydration issues first
```

---

## Audit-All Workflow

### Severity Levels

| Severity | Issues |
|----------|--------|
| Critical | Missing HydrationBoundary, missing prefetch, return null on !data, components in app router folders, using new QueryClient() instead of getQueryClient() |
| Warning | Missing loading.tsx, missing error.tsx, inline queries, wrong fetcher import, missing getServerAuth, missing notFound() for detail pages |
| Info | Missing skeleton match, could use pattern component, file structure suggestions, missing generateMetadata for detail pages |

### Audit Flow

```
1. Select target app
   - Confirm with user before scanning

2. Discover all pages
   - Find all page.tsx files in app/(authenticated)/
   - Identify page types (list, detail, tab)
   - Map associated content.tsx, loading.tsx files

3. Check each page against review checklist
   - SSR hydration (HydrationBoundary, prefetch)
   - Client components (useQuery, skeleton fallback)
   - Query structure (keys.ts, server.ts, client.ts)
   - File structure (no components in app/ folders)
   - Loading states (loading.tsx exists, mirrors content)
   - Routing (tab links, @header/default.tsx)
   - Auth/API patterns (dual fetchers, cookie handling)

4. Generate consolidated report
   - Group issues by severity (critical, warning, info)
   - Count issues by category
   - List affected files
   - Suggest fix priority order
```

### Discovery Commands

Paths below assume a monorepo structure (`apps/{app}/src/app`). For single-app projects, adjust to `src/app`.

```bash
# Find all page.tsx files
find apps/{app}/src/app -name "page.tsx" -type f

# Find pages missing loading.tsx siblings
for page in $(find apps/{app}/src/app -name "page.tsx"); do
  dir=$(dirname "$page")
  if [ ! -f "$dir/loading.tsx" ]; then
    echo "Missing: $dir/loading.tsx"
  fi
done

# Find content.tsx returning null
grep -r "return null" apps/{app}/src/app --include="content.tsx"

# Find pages without HydrationBoundary
grep -L "HydrationBoundary" apps/{app}/src/app/**/page.tsx

# Find components in app router folders (should be in components/)
find apps/{app}/src/app -name "*.tsx" \
  ! -name "page.tsx" ! -name "content.tsx" ! -name "loading.tsx" \
  ! -name "layout.tsx" ! -name "default.tsx" ! -name "error.tsx" \
  ! -name "not-found.tsx" -type f
```

---

## Upgrade Workflow

### When to Use

- Monthly maintenance
- After Next.js or React Query major version releases
- When encountering unexpected behavior that might indicate outdated patterns

### Upgrade Flow

```
1. Check upgrade config
   - Show days since last upgrade
   - List sources to check

2. Fetch latest documentation
   - Next.js App Router docs (SSR, streaming, parallel routes)
   - TanStack React Query docs (hydration, prefetch)
   - Search for recent blog posts and discussions

3. Compare against current skill
   - Are HydrationBoundary patterns still recommended?
   - Any API changes to prefetchQuery/dehydrate?
   - New patterns we should adopt?
   - Deprecated approaches we're using?

4. Propose updates (require approval)
   - List specific changes with reasoning
   - Show before/after for pattern changes
   - Link to authoritative sources

5. After approval
   - Update SKILL.md and references/*.md
   - Add entry to change log
```

### Sources to Check

| Source | Topics |
|--------|--------|
| nextjs.org/docs/app | App Router, SSR, streaming, parallel routes, loading UI |
| vercel.com/blog | Next.js patterns, performance, best practices |
| tanstack.com/query/latest/docs | SSR hydration, prefetching, QueryClient |
| react.dev | Server Components, Suspense, transitions |
