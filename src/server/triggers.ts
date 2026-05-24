import { Hono } from 'hono';
import { context, reddit, redis } from '@devvit/web/server';
import { REDIS_KEYS } from './core/constants';
import { saveRules } from './core/saveRules';

export const triggers = new Hono();

triggers.post("/on-app-install", async (c) => {
  try {

    const { subredditName } = context

    const fetchedRules = await redis.get(REDIS_KEYS.RULES)

    if (fetchedRules) {
      return c.json({ status: 'success', message: "rules saved successfully" }, 200)
    }

    await reddit.createUserFlairTemplate({
      subredditName,
      text: "Cultural Contributor",
    })

    const rules = await reddit.getRules(subredditName)

    await saveRules(rules)

    return c.json({ status: 'success', message: "rules saved successfully" }, 200)

  } catch (error) {
    console.error(`Error while saving rules: ${error}`);
    return c.json({ status: 'error', message: 'Trigger failed' }, 400);
  }
})
