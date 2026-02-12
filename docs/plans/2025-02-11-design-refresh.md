# Design Refresh Plan

## Theme Foundation
- **Body font**: Inter → DM Sans (Google Fonts, weights 400, 500, 600)
- **Accent colors**: Add `--color-brand-sand: #C9B06B` and `--color-brand-cream: #FAF8F5`
- **Remove** broken `prefers-color-scheme: dark` media query
- **Add keyframes**: `fade-in-up` (translateY + opacity) with stagger utility classes

## Typography Normalization
- All inner page h1: `font-heading text-3xl sm:text-4xl font-bold uppercase tracking-tight`
- Fix Teams h1 (add tracking-tight)
- Fix Aces in Action h1 (remove md:text-5xl, tracking-wide → tracking-tight, left-align)
- Section h2s: `font-heading text-2xl font-bold uppercase`
- Containers: `max-w-3xl` for prose, `max-w-6xl` for grids

## Inner Page Hero Banners
- All inner pages get a dark banner strip (`bg-brand-black`, `py-8 sm:py-12`)
- Title in white with thin red underline accent
- Visual continuity with header

## Component Enhancements
- **Board cards**: Left border-4 in brand-red, hover lift
- **Testimonials**: Large decorative `"` in brand-sand, prose in font-serif (Lora), red dash before attribution
- **News cards**: Add `hover:bg-brand-gray-100`
- **Quick link cards**: Top border-2 in brand-red

## Carousel Upgrade
- Dot indicators below image
- Prev/next arrow buttons
- Pause auto-advance on hover

## Footer Expansion
- Two-column desktop: left = logo + tagline + social, right = quick nav links
- Contact email below
- No CTA or registration links
