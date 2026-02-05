# Frontend Guide

## Overview

The frontend is a React single-page application located in the `frontend/` directory. It communicates with the Hook App backend via REST APIs served by Fastify.

## Technology Stack

| Technology | Purpose | Version |
|---|---|---|
| React | UI library | 19.x |
| TypeScript | Type safety | 5.9+ |
| Vite | Build tool & dev server | 6.x |
| TanStack Router | File-based routing | 1.x |
| TanStack Query | Server state management | 5.x |
| Zustand | Client state management | 5.x |
| Shadcn UI | Component library | Latest |
| Tailwind CSS | Utility-first CSS | 4.x |
| Biome | Linter & formatter | 2.x |

## Project Structure

```
frontend/
├── src/
│   ├── main.tsx                 # App entry point (React root, providers)
│   ├── app.css                  # Global styles, Tailwind imports, CSS variables
│   ├── api/
│   │   └── client.ts            # API client (typed fetch functions)
│   ├── components/
│   │   └── ui/                  # Shadcn UI components
│   │       ├── badge.tsx
│   │       ├── button.tsx
│   │       ├── card.tsx
│   │       └── input.tsx
│   ├── lib/
│   │   └── utils.ts             # Utility functions (cn helper)
│   ├── routes/
│   │   ├── __root.tsx           # Root layout (nav, notifications)
│   │   ├── index.tsx            # Home page (/)
│   │   └── items.tsx            # Items CRUD example (/items)
│   ├── store/
│   │   └── app-store.ts         # Zustand global state store
│   └── routeTree.gen.ts         # Auto-generated route tree (DO NOT EDIT)
├── public/                      # Static assets
├── index.html                   # HTML entry point
├── package.json                 # Frontend dependencies and scripts
├── vite.config.ts               # Vite configuration with plugins
├── tsconfig.json                # TypeScript project references
├── tsconfig.app.json            # App TypeScript config
├── tsconfig.node.json           # Node (Vite config) TypeScript config
├── biome.json                   # Frontend Biome config (extends root)
└── components.json              # Shadcn UI configuration
```

## Key Patterns

### File-Based Routing (TanStack Router)

Routes are defined by files in `src/routes/`. The TanStack Router Vite plugin auto-generates `routeTree.gen.ts`.

**Adding a new route:**

1. Create a file in `src/routes/`:
   ```
   src/routes/about.tsx        → /about
   src/routes/users.tsx         → /users
   src/routes/users/$id.tsx     → /users/:id (dynamic param)
   src/routes/settings/index.tsx → /settings
   ```

2. Use `createFileRoute` to define the route:
   ```typescript
   import { createFileRoute } from '@tanstack/react-router';

   export const Route = createFileRoute('/about')({
     component: AboutPage,
   });

   function AboutPage() {
     return <div>About page content</div>;
   }
   ```

3. The route tree is auto-generated when running `pnpm frontend:dev`.

**Route with data loading:**
```typescript
export const Route = createFileRoute('/users/$id')({
  component: UserPage,
  loader: async ({ params }) => {
    return fetchUser(params.id);
  },
});
```

**Navigation:**
```typescript
import { Link, useNavigate } from '@tanstack/react-router';

// Declarative
<Link to="/users" className="...">Users</Link>

// Programmatic
const navigate = useNavigate();
navigate({ to: '/users/$id', params: { id: '123' } });
```

### Server State (TanStack Query)

Use TanStack Query for all server data fetching, caching, and mutations.

**Querying data:**
```typescript
import { useQuery } from '@tanstack/react-query';
import { api } from '@/api/client';

const { data, isLoading, error } = useQuery({
  queryKey: ['items'],
  queryFn: api.getItems,
});
```

**Mutating data:**
```typescript
import { useMutation, useQueryClient } from '@tanstack/react-query';

const queryClient = useQueryClient();

const createItem = useMutation({
  mutationFn: api.createItem,
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['items'] });
  },
});

// Usage
createItem.mutate('New item title');
```

**Query key conventions:**
- `['items']` - list of items
- `['items', id]` - single item by id
- `['health']` - health check
- Use consistent, hierarchical keys for cache invalidation

### Client State (Zustand)

Use Zustand for UI-only state that doesn't come from the server.

**Store pattern:**
```typescript
import { create } from 'zustand';

interface MyStore {
  count: number;
  increment: () => void;
}

export const useMyStore = create<MyStore>((set) => ({
  count: 0,
  increment: () => set((state) => ({ count: state.count + 1 })),
}));
```

**Usage in components:**
```typescript
const count = useMyStore((s) => s.count);
const increment = useMyStore((s) => s.increment);
```

**When to use Zustand vs TanStack Query:**
- **Zustand**: UI toggles, filters, sidebar state, modals, theme, selections
- **TanStack Query**: API data, server state, anything that comes from the backend

### API Client

The API client in `src/api/client.ts` provides typed functions for all backend endpoints.

**Adding a new API endpoint:**
```typescript
// In src/api/client.ts
export interface NewResource {
  id: string;
  name: string;
}

export const api = {
  // ... existing endpoints
  getResources: () => request<NewResource[]>('/resources'),
  createResource: (name: string) =>
    request<NewResource>('/resources', {
      method: 'POST',
      body: JSON.stringify({ name }),
    }),
};
```

### Shadcn UI Components

Components live in `src/components/ui/`. They use the `cn()` utility for class merging.

**Available components:**
- `Button` - with variants: default, destructive, outline, secondary, ghost, link
- `Card` - with CardHeader, CardTitle, CardDescription, CardContent, CardFooter
- `Input` - form input element
- `Badge` - with variants: default, secondary, destructive, outline

**Adding new Shadcn components:**

Option 1 - Use the CLI:
```bash
cd frontend && npx shadcn@latest add dialog
```

Option 2 - Create manually following the pattern in existing components.

### Styling with Tailwind CSS v4

Tailwind CSS v4 uses CSS-first configuration. Theme variables are defined in `src/app.css`.

**Adding custom theme values:**
```css
/* In src/app.css */
@theme inline {
  --color-brand: var(--brand);
}

:root {
  --brand: oklch(0.6 0.2 250);
}
```

**Path alias:**
Use `@/` to import from `src/`:
```typescript
import { Button } from '@/components/ui/button';
import { api } from '@/api/client';
import { useAppStore } from '@/store/app-store';
```

## Development Workflow

### Running the Full Stack

```bash
# Terminal 1: Start backend (Fastify + Hook App)
pnpm dev

# Terminal 2: Start frontend (Vite dev server)
pnpm frontend:dev
```

The Vite dev server on port 5173 proxies `/api/*` requests to the backend on port 3000.

### Scripts

From the **project root**:
```bash
pnpm frontend:dev           # Start Vite dev server
pnpm frontend:build         # Build for production
pnpm frontend:type-check    # TypeScript type checking
pnpm frontend:lint          # Lint with Biome
pnpm frontend:lint:fix      # Auto-fix lint issues
pnpm frontend:format        # Format with Biome
pnpm frontend:check         # Type check + lint + format
```

From the **frontend directory**:
```bash
pnpm dev                    # Start Vite dev server
pnpm build                  # Build for production
pnpm preview                # Preview production build
pnpm type-check             # TypeScript type checking
pnpm check                  # All checks
```

## Common Tasks

### Adding a New Page

1. Create route file: `frontend/src/routes/my-page.tsx`
2. Define route component using `createFileRoute`
3. Add navigation link in `__root.tsx` if needed
4. Route tree auto-regenerates on save

### Adding a New API Integration

1. Define types in `frontend/src/api/client.ts`
2. Add API functions to the `api` object
3. Use `useQuery` / `useMutation` in your component
4. Add corresponding backend route in a hook-app feature

### Adding Client-Side State

1. Add state + actions to `frontend/src/store/app-store.ts`
2. Or create a new store file in `frontend/src/store/`
3. Use the store hook in components: `useMyStore((s) => s.value)`

### Adding a Shadcn Component

1. Run `cd frontend && npx shadcn@latest add <component>`
2. Or create manually in `frontend/src/components/ui/`
3. Import using `@/components/ui/<component>`

## Important Rules

1. **Never edit `routeTree.gen.ts`** - It's auto-generated
2. **Use `@/` path alias** for all imports from `src/`
3. **Server data goes through TanStack Query** - never store API data in Zustand
4. **UI-only state goes in Zustand** - filters, toggles, selections
5. **Shadcn components in `components/ui/`** - custom components elsewhere in `components/`
6. **API types defined in `api/client.ts`** - keep types close to their API functions
7. **Use pnpm** - never npm or yarn
8. **Tailwind CSS v4** - configure via CSS, not JavaScript config files
