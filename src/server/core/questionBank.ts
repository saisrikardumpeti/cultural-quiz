import type { RedisClient } from '@devvit/redis';
import type { QuizQuestion } from '../../shared/api';

export async function getBank(redis: RedisClient): Promise<QuizQuestion[]> {
  try {
    const data = await redis.get("questions:bank");
    if (!data) {
      return [];
    }
    return JSON.parse(data) as QuizQuestion[];
  } catch (error) {
    console.warn(`[QuestionBank] Redis read failure on bank load: ${error}`);
    return [];
  }
}

export async function saveBank(redis: RedisClient, questions: QuizQuestion[]): Promise<void> {
  try {
    await redis.set("questions:bank", JSON.stringify(questions));
  } catch (error) {
    console.error(`[QuestionBank] Redis write failure on bank save: ${error}`);
  }
}

export async function appendToBank(
  redis: RedisClient,
  newQuestions: QuizQuestion[]
): Promise<QuizQuestion[]> {
  const bank = await getBank(redis);
  const merged = [...bank, ...newQuestions];
  await saveBank(redis, merged);
  return merged;
}

export function sampleFromBank(bank: QuizQuestion[], count: number): QuizQuestion[] {
  const shuffled = [...bank];
  for (let i = 0; i < shuffled.length - 1; i++) {
    const j = i + Math.floor(Math.random() * (shuffled.length - i));
    const temp = shuffled[i];
    const target = shuffled[j];
    if (temp !== undefined && target !== undefined) {
      shuffled[i] = target;
      shuffled[j] = temp;
    }
  }
  return shuffled.slice(0, count);
}

export function isBankFull(bank: QuizQuestion[], threshold: number): boolean {
  return bank.length >= threshold;
}
