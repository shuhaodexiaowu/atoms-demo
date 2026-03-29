# Repository Guidelines

## Project Structure & Module Organization
This repository is a small `Vite + React + TypeScript` app. Main source files live in `src/`.

- `src/main.tsx`: app bootstrap and global CSS import.
- `src/App.tsx`: primary UI flow and page state.
- `src/App.module.css`: component-scoped styles.
- `src/styles/global.css`: global tokens and resets.
- `src/lib/`: utility modules such as `app-generator.ts` and `supabase.ts`.
- `dist/`: production build output. Treat as generated, not source.

Keep new UI code near its owning feature. If `App.tsx` grows further, split view logic into `src/components/` or `src/features/` instead of adding more top-level complexity.

## Build, Test, and Development Commands
- `npm install`: install dependencies.
- `npm run dev`: start the local Vite dev server.
- `npm run build`: run TypeScript build checks and create a production bundle in `dist/`.
- `npm run preview`: serve the latest production build locally.

Example: run `npm run dev`, then verify auth and preview flows before submitting changes.

## Coding Style & Naming Conventions
Use TypeScript, 2-space/consistent indentation as already present, and UTF-8 encoding without BOM.

- Components and type aliases: `PascalCase`
- Variables, functions, hooks: `camelCase`
- CSS Modules classes: descriptive `camelCase`
- Utility files: kebab-case such as `app-generator.ts`

Prefer small focused functions, avoid duplicate UI/state logic, and keep Supabase access inside dedicated helpers under `src/lib/`.

## Testing Guidelines
No automated test framework is configured yet. Until one is added, use `npm run build` as the minimum validation gate and manually verify:

- login/register flow
- project creation and switching
- generated preview rendering in the iframe

When tests are introduced, place them beside source as `*.test.ts` or `*.test.tsx`.

## Commit & Pull Request Guidelines
Git history is not available in this workspace snapshot, so no repository-specific commit pattern can be inferred. Use short imperative commit messages, for example: `feat: split workspace sidebar state`.

PRs should include:
- a brief summary of behavior changes
- affected files or modules
- screenshots or short recordings for UI changes
- environment notes for `.env.local` or Supabase-related changes

## Security & Configuration Tips
Do not commit real secrets. Use `.env.example` as the template and keep local credentials in `.env.local`. Before merging, confirm Supabase keys and URLs are loaded from environment variables rather than hardcoded.
