# Tripletown Aces Website Rebuild - Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Rebuild tripletownaces.com as a static Next.js site hosted on Vercel, replacing the current Squarespace site with a modern, fast, maintainable site using JSON data and Markdown content.

**Architecture:** Next.js 15 App Router with static generation. Content stored as JSON (structured data) and Markdown (prose). Tailwind CSS for styling. All pages statically generated at build time - no server-side rendering or API routes needed.

**Tech Stack:** Next.js 15, TypeScript, Tailwind CSS v4, next/font (Barlow Condensed + Inter), gray-matter + remark for Markdown, Vercel hosting

---

## Site Map

```
/                       → Home (hero, mission, featured content)
/about/history          → Founder story / org history (Markdown)
/about/board            → Board of Directors (JSON data)
/about/high-ace         → "The High Ace" essay (Markdown)
/about/news             → In the News - article links (JSON data)
/teams                  → All teams with tabbed interface (JSON data)
/aces-in-action         → Testimonials & stories (Markdown)
```

## Content Directory Structure

```
/content
  /data
    site.json           → Site-wide config (social links, tagline, mission)
    teams.json          → All 16 teams (rosters + schedules)
    board.json          → Board of directors
    news.json           → News article links
  /pages
    history.md          → History narrative prose
    high-ace.md         → High Ace essay prose
  /testimonials
    zach-williams.md    → Individual testimonial files
    al-lipscomb.md
    fulton-beard.md
    lisa-woods.md
    bigger-than-baseball.md
```

## Brand Tokens

```
Colors:
  --red:    #CC2229  (primary - pulled from logo, verify during implementation)
  --black:  #111111  (primary dark)
  --white:  #FFFFFF  (backgrounds)
  --gray-1: #F5F5F5  (light bg sections)
  --gray-2: #E5E5E5  (borders, dividers)
  --gray-3: #6B7280  (secondary text)

Fonts:
  Headings: Barlow Condensed (600, 700) - bold athletic feel
  Body:     Inter (400, 500, 600) - clean readability

Logos:
  /public/logos/bird-logo.png   → Full bird mark (hero, about)
  /public/logos/a-logo.png      → Script A over home plate (nav, favicon)
```

---

## Task 1: Project Scaffolding

**Files:**
- Create: `package.json`, `next.config.ts`, `tsconfig.json`, `tailwind.config.ts`, `postcss.config.js`
- Create: `app/layout.tsx`, `app/page.tsx`, `app/globals.css`

**Step 1: Initialize Next.js project**

Run:
```bash
cd /Users/andrew/repos/tripletownaces.com
bunx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir=false --import-alias="@/*"
```

Expected: Project scaffolded with App Router, Tailwind, TypeScript.

**Step 2: Install additional dependencies**

Run:
```bash
bun add gray-matter remark remark-html
```

**Step 3: Configure fonts in `app/layout.tsx`**

Replace the default font setup with:

```tsx
import { Barlow_Condensed, Inter } from "next/font/google";

const barlow = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-barlow",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});
```

Apply both font variables to the `<html>` tag's className.

**Step 4: Configure Tailwind theme colors**

Update `tailwind.config.ts` to extend the theme with brand colors:

```ts
colors: {
  brand: {
    red: "#CC2229",    // verify against logo
    black: "#111111",
    gray: {
      100: "#F5F5F5",
      200: "#E5E5E5",
      500: "#6B7280",
    },
  },
}
```

Add the font families to the Tailwind config:
```ts
fontFamily: {
  heading: ["var(--font-barlow)", "sans-serif"],
  body: ["var(--font-inter)", "sans-serif"],
}
```

**Step 5: Verify dev server starts**

Run: `bun dev`
Expected: App running on localhost:3000 with no errors.

**Step 6: Move downloaded logos to public directory**

```bash
mkdir -p public/logos
mv bird-logo.png public/logos/
mv a-logo.png public/logos/
mv main-logo.png public/logos/
```

**Step 7: Commit**

```bash
git init
git add .
git commit -m "feat: scaffold Next.js project with Tailwind, fonts, brand config"
```

---

## Task 2: Content Data Files

**Files:**
- Create: `content/data/site.json`
- Create: `content/data/teams.json`
- Create: `content/data/board.json`
- Create: `content/data/news.json`
- Create: `content/pages/history.md`
- Create: `content/pages/high-ace.md`
- Create: `content/testimonials/*.md` (5 files)

**Step 1: Create `content/data/site.json`**

```json
{
  "name": "Tripletown Aces",
  "tagline": "Have the Courage to Compete with Character",
  "mission": "The Tripletown Aces Baseball & Softball Program is a youth development, athletic and mentorship organization that blesses and enriches the lives of young men, women, and their families through athletics, education, community outreach, strategic partnering, and charitable endeavors.",
  "social": {
    "facebook": "https://facebook.com/tripletownacesbaseball",
    "instagram": "https://instagram.com/bethehighace/",
    "twitter": "https://twitter.com/tripletownaces"
  },
  "stats": {
    "teams": 16,
    "families": "185+",
    "founded": 2013
  }
}
```

**Step 2: Create `content/data/teams.json`**

Array of team objects. Each team:

```json
[
  {
    "id": "9u-campbell",
    "name": "9U Campbell",
    "ageGroup": "9U",
    "coach": "Campbell",
    "players": [
      { "number": 2, "name": "Beckett Schuler" },
      { "number": 7, "name": "Reese Dacheux" },
      { "number": 8, "name": "Bentley Senft" },
      { "number": 20, "name": "John Keener" },
      { "number": 22, "name": "Gator Myers" },
      { "number": 23, "name": "Jonah De Los Santos" },
      { "number": 24, "name": "Seth Finn" },
      { "number": 27, "name": "Finn Campbell" },
      { "number": 35, "name": "Kadin Henry" },
      { "number": 42, "name": "Rylan Hake" },
      { "number": 99, "name": "Justus Phillips" }
    ],
    "schedule": [
      { "event": "In the Net Dome", "startDate": "2025-03-15", "endDate": "2025-03-15", "location": "Palmyra, PA" },
      { "event": "FutureStars Spring Opener", "startDate": "2025-04-05", "endDate": "2025-04-06", "location": "Hershey, PA" },
      { "event": "FutureStars May Massacre", "startDate": "2025-05-17", "endDate": "2025-05-18", "location": "Hershey, PA" },
      { "event": "Armed Forces Slugfest", "startDate": "2025-05-31", "endDate": "2025-06-01", "location": "Frederick, MD" },
      { "event": "FutureStars Father's Day Classic", "startDate": "2025-06-14", "endDate": "2025-06-15", "location": "Hershey, PA" },
      { "event": "Ripken Experience 9u Stars and Stripes", "startDate": "2025-07-04", "endDate": "2025-07-06", "location": "Aberdeen, MD" },
      { "event": "FutureStars Blue Mountain Battle", "startDate": "2025-07-26", "endDate": "2025-07-27", "location": "Hershey, PA" },
      { "event": "FutureStars Happy Valley Showdown", "startDate": "2025-08-02", "endDate": "2025-08-03", "location": "State College, PA" },
      { "event": "Diamond Premier Summer Sizzler", "startDate": "2025-08-09", "endDate": "2025-08-10", "location": "Newville, PA" },
      { "event": "Essex Express Labor Day Shootout", "startDate": "2025-08-30", "endDate": "2025-08-31", "location": "Essex, MD" }
    ]
  }
]
```

Populate all 16 teams. Teams without data yet get empty `players: []` and `schedule: []` arrays.

**Step 3: Create `content/data/board.json`**

```json
[
  { "name": "Kevin Lawrence", "role": "President" },
  { "name": "James Collins Jr.", "role": "Vice President" },
  { "name": "Tim Klimchock", "role": "Treasurer" },
  { "name": "Matt Beard", "role": "General Manager, Director of Baseball Operations" },
  { "name": "Angie Yelton", "role": "Secretary" },
  { "name": "Meghan Leibensperger", "role": "Positive Communications Director" },
  { "name": "Collin Harris", "role": "Athlete Character Enrichment (ACE) Director" }
]
```

**Step 4: Create `content/data/news.json`**

```json
[
  {
    "title": "Tripletown Aces Baseball Program brings Red Lion area youth together",
    "source": "BVM Sports",
    "date": "2022-08-04",
    "url": "https://bvmsports.com/2022/08/04/tripletown-aces-baseball-program-brings-red-lion-area-youth-together/"
  }
]
```

**Step 5: Create `content/pages/history.md`**

Full history narrative from Kevin Lawrence. Include the origin story (Connor's question in May 2013), growth from 11 kids to 16 teams / 185+ families, and the vision statement. Transcribe from scraped content.

**Step 6: Create `content/pages/high-ace.md`**

Full "The High Ace" essay by Kevin M. Lawrence (2014). The playing card metaphor about personal agency and character. Transcribe from scraped content.

**Step 7: Create 5 testimonial files in `content/testimonials/`**

Each file uses frontmatter + markdown body:

```markdown
---
title: "Top Notch Sportsmanship & Regard"
author: "Zach Williams"
role: "Player"
team: "16U Lawrence"
---

[Full testimonial text here]
```

Files: `zach-williams.md`, `al-lipscomb.md`, `fulton-beard.md`, `lisa-woods.md`, `bigger-than-baseball.md`

**Step 8: Commit**

```bash
git add content/
git commit -m "feat: add all site content as JSON data and Markdown files"
```

---

## Task 3: Content Loading Utilities

**Files:**
- Create: `lib/content.ts`
- Create: `lib/types.ts`

**Step 1: Create TypeScript types in `lib/types.ts`**

```ts
export interface Player {
  number: number;
  name: string;
}

export interface ScheduleEntry {
  event: string;
  startDate: string;
  endDate: string;
  location: string;
}

export interface Team {
  id: string;
  name: string;
  ageGroup: string;
  coach: string;
  players: Player[];
  schedule: ScheduleEntry[];
}

export interface BoardMember {
  name: string;
  role: string;
}

export interface NewsArticle {
  title: string;
  source: string;
  date: string;
  url: string;
}

export interface SiteConfig {
  name: string;
  tagline: string;
  mission: string;
  social: {
    facebook: string;
    instagram: string;
    twitter: string;
  };
  stats: {
    teams: number;
    families: string;
    founded: number;
  };
}

export interface Testimonial {
  slug: string;
  title: string;
  author: string;
  role: string;
  team: string;
  content: string;
}
```

**Step 2: Create content loading functions in `lib/content.ts`**

```ts
import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { remark } from "remark";
import html from "remark-html";
import type { Team, BoardMember, NewsArticle, SiteConfig, Testimonial } from "./types";

const contentDir = path.join(process.cwd(), "content");

// JSON loaders
export function getSiteConfig(): SiteConfig {
  const raw = fs.readFileSync(path.join(contentDir, "data/site.json"), "utf-8");
  return JSON.parse(raw);
}

export function getTeams(): Team[] {
  const raw = fs.readFileSync(path.join(contentDir, "data/teams.json"), "utf-8");
  return JSON.parse(raw);
}

export function getBoard(): BoardMember[] {
  const raw = fs.readFileSync(path.join(contentDir, "data/board.json"), "utf-8");
  return JSON.parse(raw);
}

export function getNews(): NewsArticle[] {
  const raw = fs.readFileSync(path.join(contentDir, "data/news.json"), "utf-8");
  return JSON.parse(raw);
}

// Markdown loaders
export async function getMarkdownPage(slug: string): Promise<{ content: string; data: Record<string, unknown> }> {
  const filePath = path.join(contentDir, "pages", `${slug}.md`);
  const raw = fs.readFileSync(filePath, "utf-8");
  const { data, content } = matter(raw);
  const result = await remark().use(html).process(content);
  return { content: result.toString(), data };
}

export async function getTestimonials(): Promise<Testimonial[]> {
  const dir = path.join(contentDir, "testimonials");
  const files = fs.readdirSync(dir).filter((f) => f.endsWith(".md"));
  const testimonials = await Promise.all(
    files.map(async (file) => {
      const raw = fs.readFileSync(path.join(dir, file), "utf-8");
      const { data, content } = matter(raw);
      const result = await remark().use(html).process(content);
      return {
        slug: file.replace(".md", ""),
        title: data.title ?? "",
        author: data.author ?? "",
        role: data.role ?? "",
        team: data.team ?? "",
        content: result.toString(),
      };
    })
  );
  return testimonials;
}
```

**Step 3: Verify content loads**

Create a temporary test in `app/page.tsx` that imports and renders `getSiteConfig()` to confirm the pipeline works. Check `bun dev` renders data.

**Step 4: Commit**

```bash
git add lib/ app/page.tsx
git commit -m "feat: add content loading utilities and TypeScript types"
```

---

## Task 4: Layout Components (Header + Footer)

**Files:**
- Create: `components/Header.tsx`
- Create: `components/Footer.tsx`
- Modify: `app/layout.tsx`

**Step 1: Build `components/Header.tsx`**

Desktop nav with:
- A-logo on the left (links to `/`)
- Nav links: Home, About (dropdown: History, Board, High Ace, In the News), Teams, Aces in Action
- Mobile: hamburger menu with slide-out nav

The About dropdown should be a simple hover/click dropdown. Use client component for mobile toggle state only.

Design notes:
- Black background header, white text, red accent on hover/active
- Logo sized ~40px height
- Sticky header with subtle shadow on scroll

**Step 2: Build `components/Footer.tsx`**

Simple footer with:
- Bird logo (small)
- Tagline
- Social media icon links (Facebook, Instagram, Twitter/X)
- Copyright line

Design notes:
- Black background, white text, red social icon hover
- Compact, not overly tall

**Step 3: Wire into `app/layout.tsx`**

Import Header and Footer, wrap `{children}` between them. Set `<html>` with font variables and `<body>` with `font-body` class.

**Step 4: Verify layout renders on all routes**

Run: `bun dev`, navigate to `/`, confirm header and footer appear.

**Step 5: Commit**

```bash
git add components/ app/layout.tsx
git commit -m "feat: add header with nav dropdown and footer with social links"
```

---

## Task 5: Home Page

**Files:**
- Modify: `app/page.tsx`

**Step 1: Build the home page**

Sections (top to bottom):

1. **Hero** - Full-width section, red background (like the main-logo image). Bird logo centered, large. Organization name below in Barlow Condensed. Tagline below that.

2. **Mission** - White background section. Mission statement text, cleanly typeset. Subtle left red border accent or similar.

3. **Featured Testimonial** - Light gray background section. One pull-quote from the testimonials (can hardcode the first or pick a compelling one). Author attribution below.

4. **Quick Links** - Simple 3-column card row linking to About, Teams, Aces in Action. Red accent on hover.

Design notes:
- No "quick glance" stats section per user request
- Keep it clean and focused - the hero should be the star
- Smooth scroll behavior

**Step 2: Verify**

Run: `bun dev`, check homepage at `/`. Verify responsive on mobile.

**Step 3: Commit**

```bash
git add app/page.tsx
git commit -m "feat: build home page with hero, mission, testimonial, links"
```

---

## Task 6: About Pages

**Files:**
- Create: `app/about/history/page.tsx`
- Create: `app/about/board/page.tsx`
- Create: `app/about/high-ace/page.tsx`
- Create: `app/about/news/page.tsx`
- Create: `app/about/layout.tsx` (optional: shared about sub-nav)

**Step 1: Create about layout with sub-navigation**

Optional shared layout at `app/about/layout.tsx` that adds a secondary nav bar linking between the four about sub-pages. Simple horizontal links below the main header.

**Step 2: Build History page (`app/about/history/page.tsx`)**

- Load markdown via `getMarkdownPage("history")`
- Render as prose with Tailwind Typography (`@tailwindcss/typography` - add as dependency)
- Page title "Our History" with Barlow Condensed heading
- Clean article-style layout, max-width for readability

**Step 3: Build Board of Directors page (`app/about/board/page.tsx`)**

- Load data via `getBoard()`
- Display as a grid of cards (2-3 columns)
- Each card: name (bold), role below
- Simple, clean presentation

**Step 4: Build High Ace page (`app/about/high-ace/page.tsx`)**

- Load markdown via `getMarkdownPage("high-ace")`
- Similar styling to History - prose layout
- Author attribution: "By Kevin M. Lawrence, 2014"

**Step 5: Build In the News page (`app/about/news/page.tsx`)**

- Load data via `getNews()`
- List of article cards: title, source, date, external link icon
- Each card links out to the article URL (target="_blank", rel="noopener")

**Step 6: Install Tailwind Typography plugin**

Run: `bun add @tailwindcss/typography`

Add to Tailwind config plugins array.

**Step 7: Verify all four about pages**

Run: `bun dev`, visit each `/about/*` route. Verify nav, content rendering, responsive.

**Step 8: Commit**

```bash
git add app/about/ components/
git commit -m "feat: add about pages - history, board, high ace, news"
```

---

## Task 7: Teams Page

**Files:**
- Create: `app/teams/page.tsx`
- Create: `components/TeamTabs.tsx` (client component)
- Create: `components/TeamRoster.tsx`
- Create: `components/TeamSchedule.tsx`

**Step 1: Build the Teams page shell (`app/teams/page.tsx`)**

Server component that:
- Loads all teams via `getTeams()`
- Groups teams by age bracket: `9U-12U`, `13U-15U`, `16U-18U`
- Passes grouped data to `<TeamTabs />`

**Step 2: Build `components/TeamTabs.tsx` (client component)**

`"use client"` component that manages tab state:
- Top level: 3 age bracket tabs (9U-12U, 13U-15U, 16U-18U)
- Within each bracket: horizontal pill buttons for each team
- Active team shows roster + schedule below
- Default: first team in first bracket selected
- Use URL search params (`?team=9u-campbell`) so team links are shareable

Design notes:
- Age bracket tabs: large, bold, red underline on active
- Team pills: smaller, inside the bracket content area
- Smooth transition when switching teams

**Step 3: Build `components/TeamRoster.tsx`**

Simple table component:
- Columns: # (number), Player Name
- Clean striped or bordered rows
- If `players` array is empty, show "Roster coming soon" message

**Step 4: Build `components/TeamSchedule.tsx`**

Schedule display:
- List of schedule entries with date badge, event name, location
- Single-day events (startDate === endDate): show "Mar 15"
- Multi-day events: show "Mar 15-16" (same month) or "Jun 30 - Jul 1" (cross-month)
- If `schedule` array is empty, show "Schedule coming soon" message

**Step 5: Verify**

Run: `bun dev`, navigate to `/teams`. Test:
- Tab switching between age brackets
- Team selection within brackets
- Teams with data show roster + schedule
- Teams without data show "coming soon" messages
- URL updates with team selection

**Step 6: Commit**

```bash
git add app/teams/ components/Team*
git commit -m "feat: add teams page with tabbed interface, roster, and schedule"
```

---

## Task 8: Aces in Action Page

**Files:**
- Create: `app/aces-in-action/page.tsx`

**Step 1: Build the Aces in Action page**

- Load all testimonials via `getTestimonials()`
- Display as a vertical stack of testimonial cards
- Each card: title (heading), author + role + team attribution, full story text
- Alternating subtle background colors (white / light gray) for visual separation
- Clean typography, readable line lengths

**Step 2: Verify**

Run: `bun dev`, visit `/aces-in-action`. Check all 5 testimonials render correctly.

**Step 3: Commit**

```bash
git add app/aces-in-action/
git commit -m "feat: add aces in action testimonials page"
```

---

## Task 9: SEO & Metadata

**Files:**
- Modify: `app/layout.tsx` (default metadata)
- Modify: each `page.tsx` (per-page metadata)
- Create: `app/favicon.ico` (from A-logo)

**Step 1: Set default metadata in root layout**

```ts
export const metadata: Metadata = {
  title: {
    default: "Tripletown Aces | Youth Baseball & Softball",
    template: "%s | Tripletown Aces",
  },
  description: "Youth development baseball and softball program in Central Pennsylvania. Have the Courage to Compete with Character.",
};
```

**Step 2: Add per-page metadata exports**

Each page.tsx exports a `metadata` object with appropriate `title` and `description`:
- Home: default (no override needed)
- History: "Our History"
- Board: "Board of Directors"
- High Ace: "The High Ace"
- News: "In the News"
- Teams: "2025 Teams"
- Aces in Action: "Aces in Action"

**Step 3: Generate favicon from A-logo**

Use the A-logo PNG to create `app/favicon.ico` (or use `app/icon.png` which Next.js supports natively).

**Step 4: Add Open Graph image**

Use the main-logo.png as the default OG image in metadata.

**Step 5: Commit**

```bash
git add app/
git commit -m "feat: add SEO metadata, favicon, and open graph tags"
```

---

## Task 10: Polish & Responsive Design Pass

**Files:**
- Modify: various component and page files

**Step 1: Mobile responsive audit**

Test every page at mobile (375px), tablet (768px), and desktop (1280px) widths:
- Header hamburger menu works on mobile
- Teams tabs scroll horizontally or stack on mobile
- Roster tables are readable on small screens
- Typography scales appropriately
- No horizontal overflow anywhere

**Step 2: Design polish**

- Consistent spacing rhythm throughout (use Tailwind spacing scale)
- Hover/focus states on all interactive elements
- Smooth transitions (150-200ms ease)
- Proper focus management for accessibility
- Check color contrast meets WCAG AA

**Step 3: Commit**

```bash
git add .
git commit -m "fix: responsive design and polish pass"
```

---

## Task 11: Vercel Deployment

**Files:**
- Verify: `next.config.ts` (no special config needed for Vercel)
- Create: `.gitignore` (should already exist from create-next-app)

**Step 1: Verify build succeeds locally**

Run: `bun run build`
Expected: Build completes with all pages statically generated.

**Step 2: Deploy to Vercel**

Run:
```bash
bunx vercel
```

Follow prompts to link project. Verify deployment succeeds and site is live at the preview URL.

**Step 3: Commit any deployment config if generated**

```bash
git add .
git commit -m "chore: vercel deployment configuration"
```

---

## Scraping Notes

The following team pages need to be scraped during Task 2 to populate `teams.json`. Only 9U Campbell was fully scraped during planning. The remaining 15 teams need their rosters and schedules pulled:

- 10U Riley
- 11U Lacerda
- 12U Yelton
- 13U Ilgenfritz
- 13U Vazquez
- 14U Lawrence (template/TBD - may have empty data)
- 14U Renoll
- 15U Snyder
- 15U Heist
- 16U Meyer
- 17U Koons
- 17U Chronister
- 17U Perzanowski
- 18U Kipple
- 18U Smith

URL pattern: `https://tripletownaces.com/{id}` (e.g., `/10u-riley`, `/13u-ilgenfritz`)

---

## Summary

| Task | Description | Dependencies |
|------|-------------|-------------|
| 1 | Project scaffolding | None |
| 2 | Content data files | Task 1 |
| 3 | Content loading utilities | Task 2 |
| 4 | Layout (Header + Footer) | Task 1 |
| 5 | Home page | Tasks 3, 4 |
| 6 | About pages | Tasks 3, 4 |
| 7 | Teams page | Tasks 3, 4 |
| 8 | Aces in Action page | Tasks 3, 4 |
| 9 | SEO & metadata | Tasks 5-8 |
| 10 | Responsive polish | Tasks 5-8 |
| 11 | Vercel deployment | All |
