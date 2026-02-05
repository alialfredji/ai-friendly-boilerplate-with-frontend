# ai-friendly-boilerplate

A modern full-stack TypeScript boilerplate designed to work seamlessly with AI coding assistants. Built with the Hook App framework backend and React frontend for modular, event-driven applications.

## Overview

This project provides a solid foundation for building full-stack applications with:
- **AI-Friendly**: Structured agents and conventions for all AI coding tools
- **Full-Stack**: Hook App backend with Fastify API + React frontend
- **Feature-based Architecture**: Modular design using hook-app services and features
- **Type Safety**: TypeScript with strict mode enabled across backend and frontend
- **Modern Frontend**: React 19, TanStack Router, TanStack Query, Zustand, Shadcn UI
- **Testing**: Comprehensive setup with Vitest
- **Code Quality**: Biome for fast linting and formatting
- **Git Hooks**: Automated checks before commits
- **CI/CD**: GitHub Actions for continuous integration (backend + frontend)

## Prerequisites

- Node.js 22+
- pnpm 10.28.1 (specified as package manager)

## Getting Started

### Installation

```bash
# Install backend dependencies
pnpm install

# Install frontend dependencies
pnpm frontend:install
```

### Development

Run the backend and frontend in separate terminals:

```bash
# Terminal 1: Start backend (Fastify API on port 3000)
pnpm dev

# Terminal 2: Start frontend (Vite dev server on port 5173)
pnpm frontend:dev
```

The frontend dev server automatically proxies `/api/*` requests to the backend.

### Building

```bash
# Build backend
pnpm build

# Build frontend
pnpm frontend:build
```

## Project Structure

```
ai-friendly-boilerplate/
├── src/                             # Backend (Hook App + Fastify)
│   ├── index.ts                     # Backend entry point
│   ├── services/
│   │   └── fastify/                 # Fastify HTTP server service
│   └── features/
│       ├── feature-example/         # Hook App example feature
│       └── feature-api-example/     # REST API example (CRUD)
├── frontend/                        # Frontend (React + Vite)
│   ├── src/
│   │   ├── main.tsx                 # React entry point
│   │   ├── app.css                  # Global styles + Tailwind CSS
│   │   ├── api/                     # Typed API client
│   │   ├── components/ui/           # Shadcn UI components
│   │   ├── lib/                     # Utilities
│   │   ├── routes/                  # TanStack Router file-based routes
│   │   └── store/                   # Zustand state management
│   ├── package.json                 # Frontend dependencies
│   └── vite.config.ts               # Vite configuration
├── docs/ai/                         # AI agent documentation
├── AGENTS.md                        # AI assistant instructions
├── package.json                     # Backend dependencies + scripts
└── biome.json                       # Biome configuration
```

## Available Scripts

### Backend
- `pnpm dev` - Start backend with hot reload
- `pnpm build` - Compile TypeScript to JavaScript
- `pnpm start` - Run compiled backend
- `pnpm type-check` - TypeScript type checking
- `pnpm test` - Run tests
- `pnpm lint` - Lint with Biome
- `pnpm check` - Run all checks

### Frontend
- `pnpm frontend:dev` - Start Vite dev server
- `pnpm frontend:build` - Build for production
- `pnpm frontend:type-check` - TypeScript type checking
- `pnpm frontend:lint` - Lint with Biome
- `pnpm frontend:check` - Run all checks

### Testing
- `pnpm test` - Run tests once
- `pnpm test:watch` - Run tests in watch mode
- `pnpm test:coverage` - Generate test coverage report

## Architecture

### Backend: Hook App + Fastify

The backend uses [@hook-app](https://www.npmjs.com/package/@hook-app) for a hooks-based architecture with Fastify as the HTTP server.

**Services** provide infrastructure (Fastify server), and **Features** implement business logic (API routes).

```
$INIT_SERVICE  → Fastify instance created
$INIT_FEATURE  → API routes registered
$START_SERVICE → Server starts listening
$START_FEATURE → Features confirm readiness
```

### Frontend: React + Vite

The frontend uses a modern React stack:
- **TanStack Router** - Type-safe file-based routing
- **TanStack Query** - Server state management (API data)
- **Zustand** - Client state management (UI state)
- **Shadcn UI** - Component library with Tailwind CSS

### API Communication

During development, the Vite dev server proxies `/api/*` to the backend. The frontend uses a typed API client for all backend calls.

## Adding a New API Endpoint

1. Create a feature in `src/features/my-feature/index.ts`
2. Get the Fastify instance from context: `getContext('fastify.instance')`
3. Register routes in `$INIT_FEATURE`
4. Add the feature to `src/index.ts`
5. Add corresponding types and fetch functions in `frontend/src/api/client.ts`
6. Use `useQuery`/`useMutation` in frontend components

## Adding a New Page

1. Create a route file in `frontend/src/routes/my-page.tsx`
2. Use `createFileRoute` from TanStack Router
3. The route tree auto-regenerates

## Resources

- [TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/intro.html)
- [Vitest Documentation](https://vitest.dev/)
- [Biome Documentation](https://biomejs.dev/)
- [Hook App Documentation](https://www.npmjs.com/package/@hook-app)
- [Fastify Documentation](https://fastify.dev/)
- [TanStack Router](https://tanstack.com/router)
- [TanStack Query](https://tanstack.com/query)
- [Zustand](https://zustand.docs.pmnd.rs/)
- [Shadcn UI](https://ui.shadcn.com/)

## License

ISC
