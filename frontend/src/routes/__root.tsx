import { useAppStore } from '@/store/app-store';
import { Link, Outlet, createRootRoute } from '@tanstack/react-router';

export const Route = createRootRoute({
  component: RootLayout,
});

function RootLayout() {
  const notification = useAppStore((s) => s.notification);
  const clearNotification = useAppStore((s) => s.clearNotification);

  return (
    <div className='min-h-screen bg-background'>
      <header className='border-b'>
        <div className='mx-auto flex h-14 max-w-5xl items-center gap-6 px-4'>
          <Link to='/' className='font-semibold text-foreground'>
            AI Boilerplate
          </Link>
          <nav className='flex gap-4 text-sm'>
            <Link
              to='/'
              className='text-muted-foreground transition-colors hover:text-foreground [&.active]:text-foreground [&.active]:font-medium'
            >
              Home
            </Link>
            <Link
              to='/items'
              className='text-muted-foreground transition-colors hover:text-foreground [&.active]:text-foreground [&.active]:font-medium'
            >
              Items
            </Link>
          </nav>
        </div>
      </header>

      {notification ? (
        <div className='mx-auto max-w-5xl px-4 pt-4'>
          <div
            className={`flex items-center justify-between rounded-md border px-4 py-3 text-sm ${
              notification.type === 'success'
                ? 'border-green-200 bg-green-50 text-green-800'
                : notification.type === 'error'
                  ? 'border-red-200 bg-red-50 text-red-800'
                  : 'border-blue-200 bg-blue-50 text-blue-800'
            }`}
          >
            <span>{notification.message}</span>
            <button
              type='button'
              onClick={clearNotification}
              className='ml-4 text-current opacity-70 hover:opacity-100'
            >
              Dismiss
            </button>
          </div>
        </div>
      ) : null}

      <main className='mx-auto max-w-5xl px-4 py-8'>
        <Outlet />
      </main>
    </div>
  );
}
