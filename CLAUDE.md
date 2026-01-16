# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev      # Start development server at localhost:3000
npm run build    # Production build
npm run lint     # Run ESLint
```

## Architecture

This is a Next.js 14 business card (명함) management app using the App Router with client-side storage.

### Data Flow
- All state is managed in `app/page.tsx` (main page component)
- Data persists via `utils/storage.ts` which wraps LocalStorage with key `namecard-data`
- Images are compressed client-side via `utils/imageCompression.ts` before being stored as base64 strings
- The storage utility returns success/failure for save operations to handle quota limits

### Key Types
`types/namecard.ts` defines the core data model:
- `NameCard`: id, name, company, imageUrl (base64), createdAt, updatedAt
- `SortField`: 'name' | 'company' | 'createdAt'
- `SortOrder`: 'asc' | 'desc'

### Component Structure
- `NameCardForm`: Modal form for create/edit with image upload and compression
- `NameCardList` / `NameCardItem`: Display grid of cards
- `SearchBar`: Real-time text search (filters by name/company)
- `SortControls`: Field and order selection
- `StorageInfo`: Shows LocalStorage usage

### Styling
Uses Tailwind CSS with a custom `primary` color palette (sky blue shades) defined in `tailwind.config.ts`.
