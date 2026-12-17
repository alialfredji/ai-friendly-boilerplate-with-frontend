# ai-friendly-boilerplate-with-frontend

A copy of [ai-friendly-boilerplate](https://github.com/alialfredji/ai-friendly-boilerplate) meant to grow into a full-stack starter with a React frontend.

- For people who want the same AI-friendly TypeScript backend setup plus a web frontend.
- The backend is the same: strict TypeScript, Vitest, Biome, Husky, CI and [hook-app](https://www.npmjs.com/package/hook-app) features.
- `AGENTS.md` and `docs/ai/` tell AI tools how the code is laid out.

Status: work in progress.
Today the `main` branch has the same code as ai-friendly-boilerplate. There is no frontend on `main` yet.
A first try (React, Vite, TanStack Router and Query, Zustand, Tailwind, and a Fastify API) is on the branch `claude/setup-react-frontend-nSCIY` from [PR #1](https://github.com/alialfredji/ai-friendly-boilerplate-with-frontend/pull/1), which was closed without merging.

## How it differs from ai-friendly-boilerplate

- ai-friendly-boilerplate: backend only. A GitHub template repo you start new projects from.
- This repo: the place where the frontend is being added. Use the other one if you only need a backend.

## Quick start

Needs Node.js (CI uses 22) and pnpm 10.

```bash
pnpm install
pnpm dev      # run with tsx
pnpm check    # type-check, tests and lint
```

Build and run the compiled app:

```bash
pnpm build
pnpm start
```

## Usage

- Add a feature: create `src/features/<name>/index.ts` and register it in `src/index.ts`. See [Adding a new feature](docs/project-guide.md#adding-a-new-feature).
- Tests: `pnpm test`, `pnpm test:watch`, `pnpm test:coverage`.
- Lint and format: `pnpm lint`, `pnpm lint:fix`, `pnpm format`.
- Before each commit, a Husky hook runs lint-staged: Biome, type-check, tests and secretlint.

## Docs

- [Project guide](docs/project-guide.md): layout, all scripts, how hook-app features work
- [AI setup](docs/ai/README.md) and the guides in [docs/ai/](docs/ai/)
- [AGENTS.md](AGENTS.md): instructions for AI assistants
- [TASKS.md](TASKS.md): task list

## License

ISC (declared in `package.json`).
