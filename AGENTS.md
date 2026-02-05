# AI-Friendly Boilerplate Project

## Project Overview

This is a **full-stack TypeScript boilerplate** built with the **Hook App framework** (@hook-app) backend and a **React** frontend. The project demonstrates modern development practices with a modular, extensible architecture.

**Key Characteristics:**
- Full-stack: Hook App backend + React frontend
- TypeScript 5.9+ with strict mode enabled
- ES modules (type: "module")
- Backend: Hook App framework with Fastify API server
- Frontend: React 19, Vite, TanStack Router, TanStack Query, Zustand, Shadcn UI
- Modern tooling: Biome, Vitest, Husky, Tailwind CSS

## Technology Stack

### Backend
- **@hook-app** (v1.0.4) - Dynamic framework with hooks system for building modular Node.js applications
- **Fastify** (v5.x) - Fast web framework for the API server
- **@fastify/cors** - CORS support for frontend communication

### Frontend
- **React** (v19.x) - UI library
- **Vite** (v6.x) - Build tool and dev server
- **TanStack Router** (v1.x) - Type-safe file-based routing
- **TanStack Query** (v5.x) - Server state management and data fetching
- **Zustand** (v5.x) - Lightweight client state management
- **Shadcn UI** - Component library built on Tailwind CSS
- **Tailwind CSS** (v4.x) - Utility-first CSS framework

### Development Tools
- **TypeScript** (v5.9+) - Strict mode enabled
- **Node.js** - ES modules with modern JavaScript features
- **pnpm** (v10.28.1) - Package manager (REQUIRED - never use npm or yarn)
- **tsx** - TypeScript execution and development
- **Biome** (v2.3.12) - Fast linter and formatter (replaces ESLint + Prettier)
- **Vitest** (v4.0+) - Fast unit test framework with coverage support
- **Husky** (v9.1+) - Git hooks for pre-commit validation
- **lint-staged** - Run linters on staged files
- **secretlint** - Prevent committing secrets

### Build & Quality Tools
- TypeScript compiler for production builds
- Vite for frontend builds
- Biome for code formatting and linting
- Pre-commit hooks: type checking, linting, testing, secret scanning

## Hook App Framework Guide

### Core Concepts

Hook App is a dynamic framework that uses a **hooks-based architecture** similar to WordPress, but for Node.js applications.

**Key Elements:**
1. **Hooks** - Named extension points where actions can attach (e.g., `$INIT_FEATURE`, `$START`)
2. **Actions** - Functions that execute when a hook is triggered
3. **Services** - Core integrations that set up shared functionality (databases, logging, etc.)
4. **Features** - Application-specific business logic built on top of services
5. **Settings** - Configuration accessible throughout the app
6. **Context** - Custom shared state across the application

### Lifecycle Hooks Reference

Hook App executes these hooks in this specific order during boot:

| Hook | Execution Mode | Purpose |
|------|----------------|---------|
| `$START` | serie | App initialization begins |
| `$SETTINGS` | serie | Configure and modify settings |
| `$INIT_SERVICES` | parallel | Initialize all services simultaneously |
| `$INIT_SERVICE` | serie | Initialize each service sequentially |
| `$INIT_FEATURES` | parallel | Initialize all features simultaneously |
| `$INIT_FEATURE` | serie | Initialize each feature sequentially |
| `$START_SERVICES` | parallel | Start all services simultaneously |
| `$START_SERVICE` | serie | Start each service sequentially |
| `$START_FEATURES` | parallel | Start all features simultaneously |
| `$START_FEATURE` | serie | Start each feature sequentially |
| `$FINISH` | serie | App fully started and ready |

### Code Patterns

#### Feature Structure (Standard Pattern)

```typescript
import type { RegisterContext } from '@hook-app';

const FEATURE_NAME = 'my-feature';

const hooks = {
  MY_CUSTOM_HOOK: 'my-custom-hook',
};

export default ({ registerAction, registerHook, getConfig, setConfig, createHook }: RegisterContext) => {
  // Register custom hooks that other features can listen to
  registerHook(hooks);

  // Initialize feature (runs during INIT_FEATURE phase)
  registerAction({
    hook: '$INIT_FEATURE',
    name: FEATURE_NAME,
    handler: () => {
      console.log('[My Feature] Initializing...');
    },
  });

  // Start feature (runs during START_FEATURE phase)
  registerAction({
    hook: '$START_FEATURE',
    name: FEATURE_NAME,
    handler: ({ getConfig, createHook }: RegisterContext) => {
      const appName = getConfig<string>('app.name', 'Default App');
      console.log(`[My Feature] Starting in ${appName}`);
      
      // Trigger custom hook
      createHook.sync(hooks.MY_CUSTOM_HOOK, { data: 'example' });
    },
  });

  // Listen to custom hooks from other features
  registerAction({
    hook: '$MY_CUSTOM_HOOK',
    name: FEATURE_NAME,
    handler: ({ data }: { data: string }) => {
      console.log('[My Feature] Received custom hook:', data);
    },
  });
};
```

#### Service Structure (Standard Pattern)

Services follow the same structure but focus on infrastructure concerns:

```typescript
import type { RegisterContext } from '@hook-app';

const SERVICE_NAME = 'my-service';

export default ({ registerAction, setContext }: RegisterContext) => {
  registerAction({
    hook: '$INIT_SERVICE',
    name: SERVICE_NAME,
    handler: async ({ setContext }: RegisterContext) => {
      // Initialize service (e.g., database connection)
      const connection = await connectToDatabase();
      
      // Store in context for other features to use
      setContext('database.connection', connection);
    },
  });

  registerAction({
    hook: '$START_SERVICE',
    name: SERVICE_NAME,
    handler: () => {
      console.log('[Service] Started and ready');
    },
  });
};
```

#### Hook Execution Modes

Hook App supports different execution modes for different use cases:

```typescript
// Synchronous execution (blocks until all handlers complete)
const results = createHook.sync('hook-name', args);

// Async sequential (one at a time, waits for each)
const results = await createHook.serie('hook-name', args);

// Async parallel (all at once, wait for all)
const results = await createHook.parallel('hook-name', args);

// Waterfall (pass result through handlers)
const { value, results } = createHook.waterfall('hook-name', initialValue);
// Example: initialValue=5 → handler1 adds 1 → handler2 multiplies by 2 → result=12
```

#### Settings and Configuration

Access and modify settings using dot-notation paths:

```typescript
// Get setting with default value
const timeout = getConfig<number>('api.timeout', 5000);

// Set/modify setting
setConfig('api.timeout', 10000);

// Get nested settings
const dbConfig = getConfig('database');
```

#### Context Management

Share state across features using context:

```typescript
// Store in context
setContext('cache.client', redisClient);

// Retrieve from context
const client = getContext<RedisClient>('cache.client');
```

### Hook App Best Practices

**DO:**
- Use descriptive feature/service names
- Register custom hooks for cross-feature communication
- Use appropriate hook execution modes (sync/serie/parallel/waterfall)
- Store shared resources in context
- Use dot-notation for nested settings
- Add proper TypeScript types to handlers
- Use lifecycle hooks in the correct order

**DON'T:**
- Don't use `$INIT_FEATURE` for async operations (use `$START_FEATURE` instead)
- Don't mutate settings directly (use `setConfig`)
- Don't rely on feature execution order (features run in parallel)
- Don't use global state (use context instead)
- Don't skip error handling in async handlers

## Code Standards

### TypeScript Rules

**Required Settings:**
- Strict mode MUST be enabled (`"strict": true`)
- Use explicit types for function parameters and return values
- Use `type` for object shapes, `interface` for extensible contracts
- Use `unknown` instead of `any` when type is truly unknown
- Enable all strict compiler options in tsconfig.json

**Naming Conventions:**
- Files: kebab-case (`my-feature.ts`, `user-service.ts`)
- Folders: kebab-case (`feature-example`, `user-management`)
- Variables/functions: camelCase (`myVariable`, `getUserData`)
- Types/Interfaces: PascalCase (`UserData`, `ApiResponse`)
- Constants: UPPER_SNAKE_CASE (`MAX_RETRIES`, `API_ENDPOINT`)
- Feature names: kebab-case strings (`'user-auth'`, `'data-sync'`)

**Import/Export Standards:**
- Use ES modules (`import`/`export`, not `require`)
- Use `.js` extension in imports (TypeScript requirement for ES modules)
- Default export for features/services
- Named exports for utilities and types
- Group imports: external packages → internal modules → types

### Package Management

**CRITICAL: Always use pnpm**
- ✅ `pnpm install` or `pnpm add <package>`
- ❌ Never use `npm install` or `yarn add`
- ❌ Never add outdated packages - always check for latest stable version
- Use `pnpm add -D` for dev dependencies
- Run `pnpm update` to update dependencies

### Code Quality

**Biome Configuration:**
- Biome handles both linting and formatting
- Configuration: `biome.json` (project root)
- Run `pnpm lint` to check for issues
- Run `pnpm lint:fix` to auto-fix issues
- Run `pnpm format` to format code
- Pre-commit hooks automatically run Biome

**Code Organization:**
- One feature per file/folder
- Keep features independent and self-contained
- Use descriptive file names that match feature names
- Group related features in folders
- Keep business logic in features, infrastructure in services

## Project Structure

```
ai-friendly-boilerplate/
├── src/                         # Backend (Hook App + Fastify)
│   ├── features/                # Application features
│   │   ├── feature-example/     # Hook App example feature
│   │   └── feature-api-example/ # REST API example feature
│   ├── services/
│   │   └── fastify/             # Fastify HTTP server service
│   └── index.ts                 # Backend entry point
├── frontend/                    # Frontend (React + Vite)
│   ├── src/
│   │   ├── api/                 # API client (typed fetch)
│   │   ├── components/ui/       # Shadcn UI components
│   │   ├── lib/                 # Utilities (cn helper)
│   │   ├── routes/              # TanStack Router file-based routes
│   │   ├── store/               # Zustand state stores
│   │   ├── main.tsx             # Frontend entry point
│   │   └── app.css              # Global styles + Tailwind
│   ├── package.json             # Frontend dependencies
│   ├── vite.config.ts           # Vite + plugins config
│   ├── biome.json               # Frontend Biome config
│   └── components.json          # Shadcn UI config
├── docs/ai/                     # AI agent documentation
│   ├── hook-app-guide.md
│   ├── coding-standards.md
│   ├── testing-guide.md
│   ├── architecture.md
│   ├── common-tasks.md
│   ├── frontend-guide.md        # Frontend patterns and setup
│   └── api-guide.md             # API integration patterns
├── AGENTS.md                    # This file
├── package.json                 # Backend dependencies + frontend scripts
├── tsconfig.json                # Backend TypeScript config
└── biome.json                   # Backend Biome config
```

### Key Files

**Backend:**
- **src/index.ts** - Main entry point that initializes Hook App with Fastify service
- **src/services/fastify/** - Fastify HTTP server as a Hook App service
- **src/features/feature-api-example/** - Example REST API endpoints
- **package.json** - Backend deps + `frontend:*` scripts

**Frontend:**
- **frontend/src/main.tsx** - React app entry with providers (QueryClient, Router)
- **frontend/src/routes/** - File-based routes (TanStack Router)
- **frontend/src/api/client.ts** - Typed API client for backend calls
- **frontend/src/store/app-store.ts** - Zustand global state
- **frontend/src/components/ui/** - Shadcn UI components

## Common Tasks

### Development

```bash
# Start backend (Fastify + Hook App on port 3000)
pnpm dev

# Start frontend (Vite dev server on port 5173)
pnpm frontend:dev

# Run backend TypeScript type checking
pnpm type-check

# Run frontend TypeScript type checking
pnpm frontend:type-check

# Run tests in watch mode
pnpm test:watch

# Run linter (backend)
pnpm lint

# Run linter (frontend)
pnpm frontend:lint
```

### Building

```bash
# Build backend for production
pnpm build

# Build frontend for production
pnpm frontend:build

# Run all backend checks (type check + test + lint)
pnpm check

# Run all frontend checks
pnpm frontend:check
```

### Testing

```bash
# Run tests once
pnpm test

# Run tests in watch mode
pnpm test:watch

# Run tests with coverage
pnpm test:coverage

# Run tests with UI
pnpm test:ui

# Run benchmarks
pnpm test:bench
```

### Adding a New Feature

1. Create folder: `src/features/my-feature/`
2. Create file: `src/features/my-feature/index.ts`
3. Implement using Hook App pattern (see examples above)
4. Export feature from index.ts
5. Import and add to features array in `src/index.ts`
6. Create test file: `src/features/my-feature/index.test.ts`
7. Run tests: `pnpm test`

### Adding a New Service

1. Create folder: `src/services/my-service/`
2. Create file: `src/services/my-service/index.ts`
3. Implement using service pattern (use `$INIT_SERVICE` and `$START_SERVICE`)
4. Store shared resources in context using `setContext`
5. Import and add to services array in `src/index.ts`
6. Document service API for features to consume

## Git Workflow

### Pre-commit Hooks

Husky automatically runs these checks before every commit:

1. **Type checking** - Ensures no TypeScript errors
2. **Linting** - Checks code quality with Biome
3. **Testing** - Runs relevant tests for changed files
4. **Secret scanning** - Prevents committing credentials

If any check fails, the commit is blocked. Fix issues before committing.

### Commit Messages

Use conventional commit format:
- `feat: add user authentication feature`
- `fix: resolve database connection timeout`
- `docs: update Hook App usage guide`
- `test: add tests for feature-example`
- `chore: update dependencies`

## CI/CD Pipeline

GitHub Actions runs two parallel jobs on every push:

**Backend CI:**
1. Install backend dependencies
2. Type check, lint, format check
3. Run tests
4. Build backend

**Frontend CI:**
1. Install frontend dependencies
2. Type check, lint, format check
3. Build frontend

All steps must pass for PR approval.

## External Documentation

For detailed guides, see the `docs/ai/` directory:

- **hook-app-guide.md** - Comprehensive Hook App patterns, lifecycle, and advanced usage
- **coding-standards.md** - TypeScript conventions, naming, imports, and best practices
- **testing-guide.md** - Vitest setup, test patterns, mocking, and coverage
- **architecture.md** - Project structure, module organization, and design decisions
- **common-tasks.md** - Step-by-step guides for frequent operations
- **frontend-guide.md** - React frontend patterns, routing, state, and components
- **api-guide.md** - Backend/frontend API integration and Fastify setup

## Important Reminders for AI Agents

1. **Always use pnpm** - Never use npm or yarn
2. **Hook App lifecycle matters** - Use correct hooks for initialization vs. starting
3. **TypeScript strict mode** - All code must type-check with strict mode
4. **Test your changes** - Write tests for new features
5. **Follow patterns** - Use the standard feature/service structure shown above
6. **Pre-commit hooks will validate** - Code must pass all checks to commit
7. **ES modules** - Use `.js` in import paths even for backend `.ts` files
8. **No outdated packages** - Always check for latest versions
9. **Biome, not ESLint/Prettier** - Use Biome commands for linting and formatting
10. **Features are parallel, services are infrastructure** - Organize code accordingly
11. **Backend and frontend are separate** - Backend in `src/`, frontend in `frontend/`
12. **API routes in features** - Register Fastify routes in `$INIT_FEATURE` using context
13. **Server state in TanStack Query** - Never store API data in Zustand
14. **Client state in Zustand** - UI toggles, filters, selections only
15. **File-based routing** - Add routes by creating files in `frontend/src/routes/`

## Questions or Issues?

- Check Hook App documentation: https://github.com/hook-app
- Review backend example: `src/features/feature-api-example/index.ts`
- Review frontend example: `frontend/src/routes/items.tsx`
- See detailed guides in `docs/ai/` directory
