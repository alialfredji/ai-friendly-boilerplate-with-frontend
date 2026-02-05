# API Integration Guide

## Overview

The backend exposes REST APIs via Fastify, integrated into the Hook App lifecycle as a service. The frontend consumes these APIs using TanStack Query with a typed fetch client.

## Architecture

```
Frontend (Vite :5173)  →  /api/*  →  Backend (Fastify :3000)
     │                                    │
     ├─ TanStack Query (data fetching)    ├─ Fastify Service (HTTP server)
     ├─ API Client (typed fetch)          ├─ API Features (route handlers)
     └─ Zustand (UI state)               └─ Hook App (lifecycle management)
```

## Backend: Adding API Endpoints

### Step 1: Create a Hook Feature for Your API

Create a new feature in `src/features/` that registers routes on the Fastify instance:

```typescript
// src/features/feature-users/index.ts
import type { RegisterContext } from 'hook-app';

const FEATURE_NAME = 'feature-users';

export default ({ registerAction }: RegisterContext) => {
  registerAction({
    hook: '$INIT_FEATURE',
    name: FEATURE_NAME,
    handler: ({ getContext }: RegisterContext) => {
      const fastify = getContext('fastify.instance');

      fastify.get('/api/users', async () => {
        return { users: [] };
      });

      fastify.post('/api/users', async (request: { body: { name: string } }) => {
        const { name } = request.body;
        return { id: '1', name };
      });
    },
  });

  registerAction({
    hook: '$START_FEATURE',
    name: FEATURE_NAME,
    handler: () => {
      console.log('[Feature Users] API endpoints registered');
    },
  });
};
```

### Step 2: Register the Feature

Add it to `src/index.ts`:

```typescript
import featureUsers from './features/feature-users/index.js';

hookApp({
  // ...
  features: [featureExample, featureApiExample, featureUsers],
});
```

### Route Registration Lifecycle

Routes MUST be registered in `$INIT_FEATURE` (synchronous). The Fastify server starts listening in `$START_SERVICE`, which runs AFTER all features are initialized.

```
$INIT_SERVICE  → Fastify instance created, stored in context
$INIT_FEATURE  → Features register routes (sync)
$START_SERVICE → Fastify.listen() called, server starts
$START_FEATURE → Features log/confirm readiness
```

### Accessing the Fastify Instance

The Fastify instance is stored in context by the Fastify service:

```typescript
const fastify = getContext('fastify.instance');
```

Available context values from the Fastify service:
- `fastify.instance` - The Fastify server instance
- `fastify.port` - Configured port number
- `fastify.host` - Configured host address

### Fastify Route Patterns

```typescript
// GET with query params
fastify.get('/api/search', async (request: { query: { q: string } }) => {
  const { q } = request.query;
  return { results: [] };
});

// POST with body
fastify.post('/api/items', async (request: { body: { title: string } }) => {
  const { title } = request.body;
  return { id: '1', title };
});

// Dynamic params
fastify.get('/api/items/:id', async (request: { params: { id: string } }) => {
  const { id } = request.params;
  return { id };
});

// Error responses
fastify.get(
  '/api/items/:id',
  async (
    request: { params: { id: string } },
    reply: { code: (code: number) => { send: (data: unknown) => void } }
  ) => {
    const item = findItem(request.params.id);
    if (!item) {
      return reply.code(404).send({ error: 'Not found' });
    }
    return item;
  }
);
```

## Frontend: Consuming APIs

### Step 1: Define Types and API Functions

Add to `frontend/src/api/client.ts`:

```typescript
export interface User {
  id: string;
  name: string;
}

export const api = {
  // ... existing endpoints
  getUsers: () => request<{ users: User[] }>('/users'),
  createUser: (name: string) =>
    request<User>('/users', {
      method: 'POST',
      body: JSON.stringify({ name }),
    }),
};
```

### Step 2: Use in Components

```typescript
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/api/client';

function UsersPage() {
  const queryClient = useQueryClient();

  // Read data
  const { data, isLoading, error } = useQuery({
    queryKey: ['users'],
    queryFn: api.getUsers,
  });

  // Write data
  const createUser = useMutation({
    mutationFn: api.createUser,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
    },
  });

  // Render
  if (isLoading) return <div>Loading...</div>;
  if (error) return <div>Error: {error.message}</div>;

  return (
    <div>
      {data?.users.map((user) => (
        <div key={user.id}>{user.name}</div>
      ))}
      <button onClick={() => createUser.mutate('New User')}>Add User</button>
    </div>
  );
}
```

## Development Proxy

During development, the Vite dev server proxies API requests:

```
Browser → http://localhost:5173/api/items
  ↓ (Vite proxy)
Backend → http://localhost:3000/api/items
```

This is configured in `frontend/vite.config.ts`:

```typescript
server: {
  proxy: {
    '/api': {
      target: 'http://localhost:3000',
      changeOrigin: true,
    },
  },
},
```

## Environment Configuration

Backend settings are configured via environment variables or Hook App settings:

```typescript
// src/index.ts
settings: {
  fastify: {
    port: Number(process.env.PORT) || 3000,
    host: process.env.HOST || '0.0.0.0',
    corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  },
},
```

## Error Handling

### Backend
Return appropriate HTTP status codes with error objects:
```typescript
reply.code(404).send({ error: 'Not found' });
reply.code(400).send({ error: 'Invalid input' });
```

### Frontend
The API client throws on non-OK responses. TanStack Query handles errors:
```typescript
const { error } = useQuery({ ... });
if (error) {
  // error.message contains the error text
}
```

## Example API Endpoints

The boilerplate includes a full example in `src/features/feature-api-example/`:

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Health check |
| GET | `/api/items` | List all items |
| GET | `/api/items/:id` | Get single item |
| POST | `/api/items` | Create item |
| PATCH | `/api/items/:id/toggle` | Toggle item completion |
| DELETE | `/api/items/:id` | Delete item |
