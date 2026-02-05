import type { FastifyInstance } from 'fastify';
import type { RegisterContext } from 'hook-app';

export type { FastifyInstance };

const SERVICE_NAME = 'fastify';

const hooks = {
  FASTIFY_ROUTE: 'fastify-route',
};

export default ({ registerAction, registerHook }: RegisterContext) => {
  registerHook(hooks);

  registerAction({
    hook: '$INIT_SERVICE',
    name: SERVICE_NAME,
    handler: async ({ getConfig, setContext }: RegisterContext) => {
      const { default: Fastify } = await import('fastify');
      const { default: cors } = await import('@fastify/cors');

      const port = getConfig<number>('fastify.port', 3000);
      const host = getConfig<string>('fastify.host', '0.0.0.0');

      const fastify = Fastify({ logger: false });

      await fastify.register(cors, {
        origin: getConfig<string>('fastify.corsOrigin', 'http://localhost:5173'),
        methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
      });

      setContext('fastify.instance', fastify);
      setContext('fastify.port', port);
      setContext('fastify.host', host);

      console.log('[Fastify] Service initialized');
    },
  });

  registerAction({
    hook: '$START_SERVICE',
    name: SERVICE_NAME,
    handler: async ({ getContext }: RegisterContext) => {
      const fastify = getContext('fastify.instance') as FastifyInstance;
      const port = getContext('fastify.port') as number;
      const host = getContext('fastify.host') as string;

      await fastify.listen({ port, host });
      console.log(`[Fastify] Server listening on http://${host}:${port}`);
    },
  });
};
