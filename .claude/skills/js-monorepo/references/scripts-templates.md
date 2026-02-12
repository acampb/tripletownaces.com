# Scripts Templates

Script and runtime config templates for the JS monorepo.

## Table of Contents

- [Root package.json](#root-packagejson)
- [.husky/pre-commit](#huskypre-commit)
- [scripts/pre-commit-checks.sh](#scriptspre-commit-checkssh)
- [scripts/bootstrap.sh](#scriptsbootstrapsh)

---

## Root package.json

```json
{
  "name": "your-project",
  "private": true,
  "version": "1.0.0",
  "engines": {
    "node": ">=22.0.0",
    "pnpm": ">=9.0.0"
  },
  "packageManager": "pnpm@9.15.0",
  "scripts": {
    "prepare": "husky",
    "bootstrap": "scripts/bootstrap.sh",
    "dev": "turbo run dev",
    "format": "prettier --check .",
    "format:write": "prettier --write .",
    "lint": "turbo run lint",
    "typecheck": "turbo run typecheck",
    "validate": "turbo run validate",
    "build": "turbo run build",
    "fix": "prettier --write . && turbo run lint --",
    "check": "prettier --write . && turbo run lint && turbo run typecheck && turbo run build",
    "test": "turbo run test",
    "test:integration": "turbo run test:integration"
  },
  "devDependencies": {
    "@eslint/js": "^9.14.0",
    "@trivago/prettier-plugin-sort-imports": "^4.3.0",
    "@types/node": "^22.10.2",
    "eslint": "^9.14.0",
    "husky": "^9.1.7",
    "prettier": "^3.3.3",
    "prettier-plugin-tailwindcss": "^0.6.8",
    "turbo": "^2.1.1",
    "typescript": "^5.6.2",
    "typescript-eslint": "^8.12.2"
  }
}
```

**Script breakdown:**

| Script | What it does |
|--------|-------------|
| `prepare` | Sets up Husky git hooks on `pnpm install` |
| `bootstrap` | One-command setup for new developers |
| `dev` | Starts all apps in dev mode (turbo orchestrated) |
| `format` | Checks formatting (CI - fails on issues) |
| `format:write` | Fixes formatting (local dev) |
| `lint` | Lints all packages via turbo |
| `typecheck` | Type-checks all packages via turbo |
| `validate` | Runs lint in all packages via turbo |
| `build` | Builds all packages respecting dependency graph |
| `fix` | Auto-fixes formatting + lint issues |
| `check` | Full validation pipeline: format → lint → typecheck → build |
| `test` | Runs all unit tests |
| `test:integration` | Runs integration tests separately |

**Key points:**
- `format` and `format:write` run at root level (Prettier doesn't need per-package config)
- `lint`, `typecheck`, `build`, `test` delegate to turbo (respects dependency graph + caching)
- `check` is the "nuclear option" - runs everything, used before merging PRs
- `fix` is for local dev - auto-corrects formatting and lint issues
- Update version ranges in `devDependencies` to current stable when initializing

**pnpm 10 migration note:** pnpm 10 requires explicit `onlyBuiltDependencies` in `.npmrc` or `package.json` for packages that run lifecycle scripts (install hooks). If you use packages like `prisma`, `sharp`, `esbuild`, or `@swc/core`, add:
```json
{
  "pnpm": {
    "onlyBuiltDependencies": ["prisma", "sharp"]
  }
}
```

**Optional additions:**
- `"dev:stack": "scripts/dev-stack.sh up"` - Start Docker services (if using Docker for local dev)
- `"dev:stack:down": "scripts/dev-stack.sh down"` - Stop Docker services
- `"prisma:generate": "pnpm --filter @your-org/api prisma generate"` - Prisma client generation
- Add `'prettier-plugin-prisma'` to devDependencies if using Prisma

## .husky/pre-commit

```bash
scripts/pre-commit-checks.sh
```

**Notes:**
- This is the entire file - just one line calling the script
- Husky v9+ uses plain scripts (no `#!/usr/bin/env sh` header needed)
- The `"prepare": "husky"` script in root package.json sets up the `.husky/` directory on install
- Keep the hook thin - all logic goes in `scripts/pre-commit-checks.sh` for testability

## scripts/pre-commit-checks.sh

```bash
#!/usr/bin/env bash
set -euo pipefail

echo "Capturing staged files..."
staged_snapshot="$(mktemp)"
git diff --cached --name-only --diff-filter=ACMR -z >"$staged_snapshot"

echo "Running automated fixes..."
pnpm fix

if [ -s "$staged_snapshot" ]; then
  echo "Restaging previously touched files..."
  xargs -0 git add -- <"$staged_snapshot"
fi
rm -f "$staged_snapshot"

echo "Linting workspace..."
pnpm lint

echo "Type-checking..."
pnpm typecheck

echo "Pre-commit checks passed!"
```

**The capture → fix → restage → validate pattern:**

This is a smart 4-step pre-commit strategy. Each step exists for a reason:

1. **Capture** - `git diff --cached` snapshots which files are staged BEFORE any changes happen. Without this, `pnpm fix` would modify files that aren't staged, and the restage step would accidentally commit unstaged work.

2. **Fix** - `pnpm fix` runs Prettier + ESLint auto-fix on the whole workspace. This modifies files on disk but does NOT stage the changes. The index (staging area) is now out of sync.

3. **Restage** - `xargs -0 git add` re-adds ONLY the originally staged files. This syncs the index with the fixed-on-disk versions. Files that were unstaged stay unstaged.

4. **Validate** - `pnpm lint` + `pnpm typecheck` runs on the workspace to verify everything passes. If fix couldn't auto-correct something, this catches it and the commit fails.

**Why this pattern matters:**
- Developers never commit formatting issues (fix handles it)
- Unstaged work-in-progress is never accidentally committed (capture/restage protects it)
- The commit hook is fast for clean code (fix is a no-op, validate uses turbo cache)
- Failed commits give clear error messages (lint or typecheck output)

**Key flags:**
- `set -euo pipefail` - Exit on any error, undefined variable, or pipe failure
- `--diff-filter=ACMR` - Only Added, Copied, Modified, Renamed files (not Deleted)
- `-z` / `-0` - Null-delimited for safe handling of filenames with spaces

**Make this file executable:**
```bash
chmod +x scripts/pre-commit-checks.sh
```

## scripts/bootstrap.sh

```bash
#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(git rev-parse --show-toplevel)"
cd "$ROOT_DIR"

echo "Bootstrapping your-project..."
echo ""

# 1. Install dependencies
echo "Installing dependencies..."
pnpm install

# 2. Start Docker services (if applicable)
# Uncomment if using Docker for local databases, Redis, etc.
# echo ""
# echo "Starting Docker services..."
# docker compose -f infra/local/docker-compose.yml up -d

# 3. Wait for services (if applicable)
# Uncomment if using Docker
# echo ""
# echo "Waiting for Postgres to be ready..."
# until docker compose -f infra/local/docker-compose.yml exec -T postgres pg_isready -U postgres > /dev/null 2>&1; do
#   sleep 1
# done
# echo "Postgres is ready!"

# 4. Database setup (if applicable)
# Uncomment if using Prisma or similar
# echo ""
# echo "Setting up database..."
# pnpm --filter @your-org/api prisma generate
# pnpm --filter @your-org/api prisma db push
# pnpm --filter @your-org/api prisma db seed

# 5. Build packages (contracts must build before apps can import)
echo ""
echo "Building packages..."
pnpm build

echo ""
echo "Bootstrap complete!"
echo ""
echo "Commands:"
echo "  pnpm dev       # Start all apps"
echo "  pnpm check     # Full validation"
echo "  pnpm test      # Run tests"
echo ""
```

**Key principles:**
- Runs from repo root regardless of where it's invoked (`git rev-parse --show-toplevel`)
- `set -euo pipefail` stops on first error (don't silently continue with broken state)
- Docker/database steps are commented out as optional - uncomment based on project needs
- Always builds packages after install (contracts/ui must be built before apps can consume them)
- Ends with helpful command reference so new developers know what to do next

**Make this file executable:**
```bash
chmod +x scripts/bootstrap.sh
```

**Customization checklist:**
- [ ] Replace `your-project` with actual project name
- [ ] Uncomment Docker steps if using local Docker services
- [ ] Uncomment database steps if using Prisma/similar
- [ ] Add environment file setup if `.env.local` files are needed
- [ ] Add any project-specific setup steps (API keys, certificates, etc.)
