import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { api } from '@/api/client';
import { useQuery } from '@tanstack/react-query';
import { createFileRoute, Link } from '@tanstack/react-router';

export const Route = createFileRoute('/')({
  component: HomePage,
});

function HomePage() {
  const health = useQuery({
    queryKey: ['health'],
    queryFn: api.health,
    refetchInterval: 10000,
  });

  return (
    <div className='space-y-8'>
      <div>
        <h1 className='text-3xl font-bold tracking-tight'>AI Friendly Boilerplate</h1>
        <p className='mt-2 text-muted-foreground'>
          A full-stack TypeScript boilerplate with Hook App backend and React frontend.
        </p>
      </div>

      <div className='grid gap-4 md:grid-cols-2 lg:grid-cols-3'>
        <Card>
          <CardHeader>
            <CardTitle className='flex items-center gap-2'>
              Backend Status
              {health.data ? (
                <Badge variant='secondary' className='bg-green-100 text-green-800'>
                  Online
                </Badge>
              ) : health.isLoading ? (
                <Badge variant='secondary'>Checking...</Badge>
              ) : (
                <Badge variant='destructive'>Offline</Badge>
              )}
            </CardTitle>
            <CardDescription>Fastify API server health check</CardDescription>
          </CardHeader>
          <CardContent>
            {health.data ? (
              <p className='text-sm text-muted-foreground'>
                Last checked: {new Date(health.data.timestamp).toLocaleTimeString()}
              </p>
            ) : health.error ? (
              <p className='text-sm text-destructive-foreground'>
                Unable to reach the backend. Make sure to run <code>pnpm dev</code> in the root
                directory.
              </p>
            ) : null}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Tech Stack</CardTitle>
            <CardDescription>Frontend technologies used</CardDescription>
          </CardHeader>
          <CardContent>
            <div className='flex flex-wrap gap-2'>
              <Badge variant='outline'>React 19</Badge>
              <Badge variant='outline'>TypeScript</Badge>
              <Badge variant='outline'>Vite</Badge>
              <Badge variant='outline'>TanStack Router</Badge>
              <Badge variant='outline'>TanStack Query</Badge>
              <Badge variant='outline'>Zustand</Badge>
              <Badge variant='outline'>Shadcn UI</Badge>
              <Badge variant='outline'>Tailwind CSS</Badge>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Example</CardTitle>
            <CardDescription>See a full CRUD example</CardDescription>
          </CardHeader>
          <CardContent>
            <p className='text-sm text-muted-foreground'>
              Check out the{' '}
              <Link to='/items' className='text-primary underline underline-offset-4'>
                Items page
              </Link>{' '}
              for a working example with API calls, state management, and UI components.
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Getting Started</CardTitle>
          <CardDescription>How to run the full-stack application</CardDescription>
        </CardHeader>
        <CardContent className='space-y-4'>
          <div className='rounded-md bg-muted p-4'>
            <pre className='text-sm'>
              <code>{`# Terminal 1: Start the backend
pnpm dev

# Terminal 2: Start the frontend
pnpm frontend:dev`}</code>
            </pre>
          </div>
          <p className='text-sm text-muted-foreground'>
            The backend runs on port 3000 (Fastify) and the frontend on port 5173 (Vite). API calls
            from the frontend are automatically proxied to the backend during development.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
