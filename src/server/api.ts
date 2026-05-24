import { Hono } from 'hono';
import { context, redis, reddit, settings } from '@devvit/web/server';
import type {
  QuizData,
  QuizQuestionFeedback,
} from '../shared/api';
import { isExpired, markExpired } from './core/expiry';

type ErrorResponse = {
  status: 'error';
  message: string;
};

export const api = new Hono();

api.get("/quiz", async (c) => {
  const { postId } = context;
  try {
    if (!postId) {
      c.status(404)
      return c.json({ status: "error", message: "no post id was given" })
    }

    const quizData = await redis.get(`quiz:${postId}:data`)

    if (!quizData) {
      c.status(404)
      return c.json({ status: "error", message: "quiz data not found" })
    }

    const quizDataJson = JSON.parse(quizData) as QuizData

    const status = await redis.get(`quiz:status:${postId}`);
    if (status === "expired") {
      c.status(410);
      return c.json({ status: "expired" });
    }

    if (status === "pending" || !status) {
      if (quizDataJson.expiresAt && isExpired(quizDataJson.expiresAt)) {
        await markExpired(redis, `quiz:${postId}:data`);
        c.status(410);
        return c.json({ status: "expired" });
      }
    }

    const correctOptionRemovedQuizData = quizDataJson.questions.map(el => {
      const { correctAnswer, explanation, ...questionWithoutCorrectAnswer } = el
      return questionWithoutCorrectAnswer
    })

    return c.json({
      quizTitle: quizDataJson.quizTitle,
      quizDescription: quizDataJson.quizDescription,
      totalQuestions: quizDataJson.totalQuestions,
      questions: correctOptionRemovedQuizData
    })
  } catch (err) {
    console.log(err)
    if (err instanceof Error) {
      c.status(500)
      return c.json({ status: "error", message: "something went wrong" })
    }
  }
})

api.post('/quiz/submit', async (c) => {
  const { postId, subredditName, username } = context;
  const body = await c.req.json<{ quizPostId: string; userAnswers: Record<string, string>; originalPostId: `t3_${string}` }>();
  const { userAnswers } = body;

  if (!username) {
    return c.json({ status: "error", message: "Unauthorized" })
  }

  try {
    const correctQuestionsCount = (await settings.get("correctQuestions")) as number

    if (!postId) {
      c.status(404)
      return c.json({ status: "error", message: "no post id was given" })
    }

    const quizData = await redis.get(`quiz:${postId}:data`)

    if (!quizData) {
      c.status(404)
      return c.json({ status: "error", message: "quiz data not found" })
    }

    const quizDataJson = JSON.parse(quizData) as QuizData

    const status = await redis.get(`quiz:status:${postId}`);
    if (status === "expired") {
      c.status(410);
      return c.json({ status: "expired" });
    }

    if (status === "pending" || !status) {
      if (quizDataJson.expiresAt && isExpired(quizDataJson.expiresAt)) {
        await markExpired(redis, `quiz:${postId}:data`);
        c.status(410);
        return c.json({ status: "expired" });
      }
    }
    const feedback: QuizQuestionFeedback[] = [];

    quizDataJson.questions.forEach((question) => {
      // Assuming userAnswers is an object mapped by question ID (e.g., { "q1": "2" })
      const userAnswer = userAnswers[`question-${question.id}`];

      // Strict comparison: Ensure your QuizQuestion type has `correctAnswer` and `explanation` properties
      const isCorrect = String(userAnswer) === String(question.correctAnswer);

      feedback.push({
        id: question.id,
        question: question.question,
        isCorrect,
        correctAnswer: question.correctAnswer,
        questionChoices: question.questionChoices,
        questionType: question.questionType,
        optionSelected: userAnswer || "",
        explanation: question.explanation || "No explanation provided."
      });
    });

    const correct = feedback.filter((f) => f.isCorrect).length;
    const passed = correct >= correctQuestionsCount

    if (!passed) {
      await redis.set(`quiz:status:${postId}`, "failed")
      return c.json({
        status: "failed",
        message: "Verification failed. Please review the explanations below.",
        feedbackData: {
          quizTitle: quizDataJson.quizTitle,
          quizDescription: quizDataJson.quizDescription,
          totalQuestions: quizDataJson.totalQuestions,
          verdict: passed ? "passed" : "failed",
          questions: feedback
        }
      });
    }
    await redis.set(`quiz:status:${postId}`, "passed")
    await reddit.approve(body.originalPostId)
    await reddit.setUserFlair({
      subredditName,
      username,
      text: "Cultural Contributor"
    })
    // 4. Success state (Optional: Trigger post approval logic here if needed)
    return c.json({
      status: "success",
      message: "Verification passed! Your post has been approved.",
      feedbackData: {
        quizTitle: quizDataJson.quizTitle,
        quizDescription: quizDataJson.quizDescription,
        totalQuestions: quizDataJson.totalQuestions,
        verdict: passed ? "passed" : "failed",
        questions: feedback
      }
    });

  } catch (err) {
    console.log(err)
    if (err instanceof Error) {
      c.status(500)
      return c.json({ status: "error", message: "something went wrong" })
    }
  }
})

api.get('/status', async (c) => {
  const { postId } = context;

  if (!postId) {
    console.error('API Init Error: postId not found in devvit context');
    return c.json<ErrorResponse>(
      {
        status: 'error',
        message: 'postId is required but missing from context',
      },
      400
    );
  }

  let quizStatus = await redis.get(`quiz:status:${postId}`)

  if (!quizStatus) {
    c.status(404)
    return c.json({ status: "error", message: "quiz data not found" })
  }

  if (quizStatus === "pending") {
    const quizDataStr = await redis.get(`quiz:${postId}:data`);
    if (quizDataStr) {
      try {
        const quizData = JSON.parse(quizDataStr) as QuizData;
        if (quizData && quizData.expiresAt && isExpired(quizData.expiresAt)) {
          await markExpired(redis, `quiz:${postId}:data`);
          quizStatus = "expired";
        }
      } catch (e) {
        console.error("Error parsing quiz data in /api/status:", e);
      }
    }
  }

  if (quizStatus === "expired") {
    return c.json({ status: "expired", quizStatus: "expired", message: "Quiz link expired." })
  }
  if (quizStatus === "pending") {
    return c.json({ status: "success", quizStatus, message: "Quiz not attempted yet." })
  }
  if (quizStatus === "failed") {
    return c.json({ status: "success", quizStatus, message: "You have failed the quiz." })
  }
  if (quizStatus === "passed") {
    return c.json({ status: "success", quizStatus, message: "You have passed the quiz." })
  }

})
