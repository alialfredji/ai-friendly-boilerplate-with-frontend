import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { api } from '@/api/client';
import { useAppStore } from '@/store/app-store';
import type { Item } from '@/api/client';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createFileRoute } from '@tanstack/react-router';
import { CheckCircle, Circle, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';

export const Route = createFileRoute('/items')({
  component: ItemsPage,
});

function ItemsPage() {
  const [newTitle, setNewTitle] = useState('');
  const filter = useAppStore((s) => s.filter);
  const setFilter = useAppStore((s) => s.setFilter);
  const showNotification = useAppStore((s) => s.showNotification);
  const queryClient = useQueryClient();

  const items = useQuery({
    queryKey: ['items'],
    queryFn: api.getItems,
  });

  const createItem = useMutation({
    mutationFn: api.createItem,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['items'] });
      setNewTitle('');
      showNotification('Item created successfully', 'success');
    },
    onError: () => {
      showNotification('Failed to create item', 'error');
    },
  });

  const toggleItem = useMutation({
    mutationFn: api.toggleItem,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['items'] });
    },
  });

  const deleteItem = useMutation({
    mutationFn: api.deleteItem,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['items'] });
      showNotification('Item deleted', 'info');
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newTitle.trim()) {
      createItem.mutate(newTitle.trim());
    }
  };

  const filteredItems = items.data?.items.filter((item: Item) => {
    if (filter === 'active') return !item.completed;
    if (filter === 'completed') return item.completed;
    return true;
  });

  const completedCount = items.data?.items.filter((i: Item) => i.completed).length ?? 0;
  const totalCount = items.data?.total ?? 0;

  return (
    <div className='space-y-6'>
      <div>
        <h1 className='text-3xl font-bold tracking-tight'>Items</h1>
        <p className='mt-2 text-muted-foreground'>
          A CRUD example demonstrating TanStack Query, Zustand, and Shadcn UI working together.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Add New Item</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className='flex gap-2'>
            <Input
              placeholder='Enter item title...'
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              disabled={createItem.isPending}
            />
            <Button type='submit' disabled={createItem.isPending || !newTitle.trim()}>
              <Plus className='h-4 w-4' />
              Add
            </Button>
          </form>
        </CardContent>
      </Card>

      <div className='flex items-center justify-between'>
        <div className='flex gap-2'>
          <Button
            variant={filter === 'all' ? 'default' : 'outline'}
            size='sm'
            onClick={() => setFilter('all')}
          >
            All ({totalCount})
          </Button>
          <Button
            variant={filter === 'active' ? 'default' : 'outline'}
            size='sm'
            onClick={() => setFilter('active')}
          >
            Active ({totalCount - completedCount})
          </Button>
          <Button
            variant={filter === 'completed' ? 'default' : 'outline'}
            size='sm'
            onClick={() => setFilter('completed')}
          >
            Completed ({completedCount})
          </Button>
        </div>
        <Badge variant='secondary'>
          {completedCount}/{totalCount} done
        </Badge>
      </div>

      {items.isLoading ? (
        <Card>
          <CardContent className='py-8 text-center text-muted-foreground'>
            Loading items...
          </CardContent>
        </Card>
      ) : items.error ? (
        <Card>
          <CardContent className='py-8 text-center text-destructive-foreground'>
            Failed to load items. Make sure the backend is running.
          </CardContent>
        </Card>
      ) : filteredItems?.length === 0 ? (
        <Card>
          <CardContent className='py-8 text-center text-muted-foreground'>
            {filter === 'all' ? 'No items yet. Add one above!' : `No ${filter} items.`}
          </CardContent>
        </Card>
      ) : (
        <div className='space-y-2'>
          {filteredItems?.map((item: Item) => (
            <Card key={item.id}>
              <CardFooter className='flex items-center justify-between p-4'>
                <button
                  type='button'
                  className='flex items-center gap-3 text-left'
                  onClick={() => toggleItem.mutate(item.id)}
                  disabled={toggleItem.isPending}
                >
                  {item.completed ? (
                    <CheckCircle className='h-5 w-5 text-green-600' />
                  ) : (
                    <Circle className='h-5 w-5 text-muted-foreground' />
                  )}
                  <span className={item.completed ? 'line-through text-muted-foreground' : ''}>
                    {item.title}
                  </span>
                </button>
                <Button
                  variant='ghost'
                  size='icon'
                  onClick={() => deleteItem.mutate(item.id)}
                  disabled={deleteItem.isPending}
                >
                  <Trash2 className='h-4 w-4 text-muted-foreground hover:text-destructive-foreground' />
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
