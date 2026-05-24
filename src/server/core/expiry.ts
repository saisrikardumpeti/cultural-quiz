import { reddit } from '@devvit/web/server';
import type { RedisClient } from '@devvit/redis';

export function isExpired(expiresAt: number): boolean {
  return Date.now() > expiresAt;
}

export async function markExpired(redis: RedisClient, quizKey: string): Promise<void> {
  const parts = quizKey.split(":");
  const postId = parts[1];

  await redis.set(`quiz:status:${postId}`, "expired");

  const quizDataStr = await redis.get(`quiz:${postId}:data`);
  let originalPostId: string | null = null;

  if (quizDataStr) {
    try {
      const quizData = JSON.parse(quizDataStr);
      if (quizData && quizData.originalPostId) {
        originalPostId = quizData.originalPostId;
      }
    } catch (e) {
      console.error("Error parsing quiz data in markExpired:", e);
    }
  }

  if (!originalPostId) {
    originalPostId = (await redis.get(`quiz:target:${postId}`)) || null;
  }

  if (originalPostId) {
    await reddit.remove(originalPostId as `t3_${string}`, true);
  }
}
