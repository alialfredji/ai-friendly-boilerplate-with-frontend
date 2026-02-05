import hookApp from 'hook-app';
import featureApiExample from './features/feature-api-example/index.js';
import featureExample from './features/feature-example/index.js';
import serviceFastify from './services/fastify/index.js';

hookApp({
  settings: {
    app: {
      name: 'AI Friendly Boilerplate',
      version: '1.0.0',
    },
    fastify: {
      port: Number(process.env['PORT']) || 3000,
      host: process.env['HOST'] || '0.0.0.0',
      corsOrigin: process.env['CORS_ORIGIN'] || 'http://localhost:5173',
    },
  },
  services: [serviceFastify],
  features: [featureExample, featureApiExample],
  trace: 'compact',
})
  .then(() => {
    console.log('App started: Successfully!');
  })
  .catch((error) => {
    console.error('Error starting app:', error);
    process.exit(1);
  });
