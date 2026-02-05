import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import type { RegisterContext } from 'hook-app';

const FEATURE_NAME = 'feature-api-example';

interface Item {
  id: string;
  title: string;
  completed: boolean;
  createdAt: string;
}

// In-memory store for example purposes
const items: Item[] = [
  { id: '1', title: 'Learn Hook App', completed: true, createdAt: new Date().toISOString() },
  {
    id: '2',
    title: 'Build API with Fastify',
    completed: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: '3',
    title: 'Set up React frontend',
    completed: false,
    createdAt: new Date().toISOString(),
  },
];

let nextId = 4;

export default ({ registerAction }: RegisterContext) => {
  registerAction({
    hook: '$INIT_FEATURE',
    name: FEATURE_NAME,
    handler: ({ getContext }: RegisterContext) => {
      const fastify = getContext('fastify.instance') as FastifyInstance;

      // Health check endpoint
      fastify.get('/api/health', () => ({
        status: 'ok',
        timestamp: new Date().toISOString(),
      }));

      // GET all items
      fastify.get('/api/items', () => ({
        items,
        total: items.length,
      }));

      // GET single item
      fastify.get<{ Params: { id: string } }>(
        '/api/items/:id',
        (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
          const { id } = request.params;
          const item = items.find((i) => i.id === id);

          if (!item) {
            return reply.code(404).send({ error: 'Item not found' });
          }

          return item;
        }
      );

      // POST create item
      fastify.post<{ Body: { title: string } }>(
        '/api/items',
        (request: FastifyRequest<{ Body: { title: string } }>) => {
          const { title } = request.body;
          const newItem: Item = {
            id: String(nextId++),
            title,
            completed: false,
            createdAt: new Date().toISOString(),
          };

          items.push(newItem);
          return newItem;
        }
      );

      // PATCH toggle item completion
      fastify.patch<{ Params: { id: string } }>(
        '/api/items/:id/toggle',
        (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
          const { id } = request.params;
          const item = items.find((i) => i.id === id);

          if (!item) {
            return reply.code(404).send({ error: 'Item not found' });
          }

          item.completed = !item.completed;
          return item;
        }
      );

      // DELETE item
      fastify.delete<{ Params: { id: string } }>(
        '/api/items/:id',
        (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
          const { id } = request.params;
          const index = items.findIndex((i) => i.id === id);

          if (index === -1) {
            return reply.code(404).send({ error: 'Item not found' });
          }

          const [deleted] = items.splice(index, 1);
          return deleted;
        }
      );

      console.log('[Feature API Example] Routes registered');
    },
  });

  registerAction({
    hook: '$START_FEATURE',
    name: FEATURE_NAME,
    handler: () => {
      console.log('[Feature API Example] Started - API endpoints available');
      console.log('  GET    /api/health');
      console.log('  GET    /api/items');
      console.log('  GET    /api/items/:id');
      console.log('  POST   /api/items');
      console.log('  PATCH  /api/items/:id/toggle');
      console.log('  DELETE /api/items/:id');
    },
  });
};
