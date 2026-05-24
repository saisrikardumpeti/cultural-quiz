import { redis, Rule } from "@devvit/web/server"
import { REDIS_KEYS } from "./constants"

export async function saveRules(rules: Rule[]) {
  try {
    const mappedRules = rules.map(el => {
      return {
        shortName: el.shortName, description: el.description
      }
    })

    await redis.set(REDIS_KEYS.RULES, JSON.stringify(mappedRules))
  } catch (err) {
    if (err instanceof Error) {
      throw new Error("Error while saving : ", err)
    }
  }

}
