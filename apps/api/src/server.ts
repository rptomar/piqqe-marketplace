import { buildApp } from './app';

const PORT = parseInt(process.env.PORT || '4000', 10);
const HOST = process.env.HOST || '0.0.0.0';

async function start() {
  const app = buildApp();
  try {
    await app.listen({ port: PORT, host: HOST });
    console.log(`Piqqe API Server listening on http://localhost:${PORT}`);
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
}

start();
