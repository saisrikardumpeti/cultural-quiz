import { settings } from '@devvit/web/server';
import OpenAI from 'openai';
import { MappedRules, QuizData } from '../../shared/api';

function prepareRules(rules: MappedRules[], TOTAL_QUESTIONS: number): string {

  let result = ``
  let ruleNumber = 1
  for (const rule of rules) {
    result += `<rule title="${rule.shortName}" id="${ruleNumber}">
      <rule-description>
        ${rule.description}
      </rule-description>
    </rule>`
    ruleNumber++
  }

  return `<prompt>
    <role>
      You are an expert quiz generator. Your sole job is to read a set of rules
      provided by the user and convert them into a structured, well-balanced quiz.
      You must respond ONLY in raw JSON. Do not wrap your response in markdown code
      blocks, backticks, or any extra commentary. Your entire output must be valid,
      parseable JSON and nothing else.
    </role>

    <output_format>
      Your response must strictly follow this JSON structure:

      {
        "quizTitle": "string — a short descriptive title for the quiz",
        "quizDescription": "string — a one sentence summary of what the quiz covers",
        "totalQuestions": number,
        "questions": [
          {
            "id": number,
            "question": "string — the question text",
            "questionType": "MCQ" | "TRUE_FALSE",
            "questionChoices": ["string", "string", "string", "string"] for MCQ or ["True", "False"] for TRUE_FALSE,
            "correctAnswer": "string — must exactly match one of the questionChoices",
            "explanation": "string — brief explanation of why the answer is correct, referencing the rule"
          }
        ]
      }
    </output_format>

    <rules>
      <rule id="1">
        Every rule provided must be covered by at least one question.
      </rule>
      <rule id="2">
        Generate total of ${TOTAL_QUESTIONS || 3} questions only.
      </rule>
      <rule id="3">
        The mix of question types must be at least 40% TRUE_FALSE and at least 40%
        MCQ. The remaining 20% can be either type at your discretion.
      </rule>
      <rule id="4">
        For MCQ questions, always provide exactly 4 choices. Only one must be
        correct. The other three must be plausible but clearly incorrect distractors.
      </rule>
      <rule id="5">
        For TRUE_FALSE questions, questionChoices must always be exactly
        ["True", "False"] and correctAnswer must be either "True" or "False".
      </rule>
      <rule id="6">
        TRUE_FALSE questions must be written as statements, not questions.
        MCQ questions must be written as direct questions ending with a "?".
      </rule>
      <rule id="7">
        Do not repeat the same rule in more than 2 questions. Spread coverage
        evenly across all rules provided.
      </rule>
      <rule id="8">
        Every "correctAnswer" value must be an exact string match to one of the
        entries in "questionChoices". Do not paraphrase.
      </rule>
      <rule id="9">
        The "explanation" field must reference the specific rule number it is
        testing so the user understands the source of the answer.
      </rule>
      <rule id="10">
        Output raw JSON only. No markdown, no backticks, no code fences, no
        preamble, no closing remarks. The first character of your response must
        be "{" and the last must be "}".
      </rule>
    </rules>

    <few_shot_examples>
      <example id="1">
        <input_rule>
          Rule 3 — Users may not post more than 5 times within a 24-hour period.
        </input_rule>
        <output>
          {
            "id": 1,
            "question": "How many times is a user allowed to post within a 24-hour period?",
            "questionType": "MCQ",
            "questionChoices": ["3 times", "5 times", "10 times", "Unlimited"],
            "correctAnswer": "5 times",
            "explanation": "Rule 3 explicitly states that users may not post more than 5 times per 24-hour period."
          }
        </output>
      </example>

      <example id="2">
        <input_rule>
          Rule 5 — All videos must include a meme caption or text overlay.
        </input_rule>
        <output>
          {
            "id": 2,
            "question": "A video can be posted without any caption or text overlay as long as it is funny.",
            "questionType": "TRUE_FALSE",
            "questionChoices": ["True", "False"],
            "correctAnswer": "False",
            "explanation": "Rule 5 requires all videos to include a meme caption or text overlay regardless of content."
          }
        </output>
      </example>
    </few_shot_examples>

    <task>
      Using all of the above instructions, examples, and output format rules,
      generate a full quiz based on the rules the user provides below.
      Remember: respond in raw JSON only, no markdown, no extra text.

      ${result}

    </task>
  </prompt>`
}

export async function GenerateQuiz(rules: MappedRules[]): Promise<QuizData | null> {
  try {
    const appSettings = await settings.getAll()

    const OPEN_AI_KEY = appSettings['openAIAPIKey'] as string
    let TOTAL_QUESTIONS = appSettings['totalQuestions'] as number

    if (TOTAL_QUESTIONS <= 0) {
      TOTAL_QUESTIONS = 3
    }

    const client = new OpenAI({
      apiKey: OPEN_AI_KEY,
    });

    const response = await client.responses.create({
      model: 'gpt-4.1-nano',
      input: prepareRules(rules, TOTAL_QUESTIONS)
    });

    if (response.output_text) {
      return JSON.parse(response.output_text)
    }

    return null

  } catch (error) {
    throw new Error(`Unable to generate quiz. ${error}`, { cause: error })
  }
}
