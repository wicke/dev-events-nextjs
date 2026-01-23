# AGENTS.md

This file provides guidance to WARP (warp.dev) when working with code in this repository.

## Project Overview

A Next.js 16 developer events hub application ("Dev Event") that aggregates hackathons, meetups, and conferences. Uses the App Router pattern with React 19.

## Commands

```bash
npm run dev      # Start development server at localhost:3000
npm run build    # Production build
npm run start    # Start production server
npm run lint     # Run ESLint
```

## Architecture

### Directory Structure
- `app/` - Next.js App Router pages and layouts
- `components/` - React components (both custom and shadcn/ui)
- `lib/` - Utilities (`utils.ts`) and data (`constants.ts`)
- `public/` - Static assets (images, icons)

### Key Patterns
- **Path alias**: Use `@/*` for imports from the project root (e.g., `@/components/EventCard`)
- **shadcn/ui**: Configured with "new-york" style. Add components via `npx shadcn@latest add <component>`
- **Tailwind CSS v4**: Custom utilities defined with `@utility` in `globals.css`. Custom color variables (e.g., `--color-primary`, `--color-dark-100`) are defined in `:root`
- **Fonts**: Schibsted Grotesk (headings) and Martian Mono (mono) loaded via `next/font/google`

### Notable Components
- `LightRays.tsx` - WebGL background effect using OGL library. Client component with shader-based rendering.
- `EventCard.tsx` - Card component for displaying event information, links to `/events/[slug]`

### Data
Events are defined in `lib/constants.ts` with type `EventItem`. Currently static data, structured for future database integration.
