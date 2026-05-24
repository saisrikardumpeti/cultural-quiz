import { Hono } from 'hono';
import { serve } from '@hono/node-server';
import { createServer, getServerPort, redis } from '@devvit/web/server';
import { triggers } from './triggers';
import { markExpired } from './core/expiry';
import { api } from './api';

const app = new Hono();
const internal = new Hono();

internal.route('/triggers', triggers);

internal.post('/scheduler/expireQuiz', async (c) => {
  try {
    const body = await c.req.json<{ name: string; data: { quizKey: string; originalPostId: string } }>();
    if (body.data && body.data.quizKey) {
      await markExpired(redis, body.data.quizKey);
    }
    return c.json({ status: 'success' }, 200);
  } catch (error) {
    console.error(`Error in expireQuiz scheduled job: ${error}`);
    return c.json({ status: 'error', message: 'Failed to expire quiz' }, 500);
  }
});

app.route('/api', api);
app.route('/internal', internal);

serve({
  fetch: app.fetch,
  createServer,
  port: getServerPort(),
});
