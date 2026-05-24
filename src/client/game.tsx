import './index.css';

import { FormEvent, StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { context, showToast } from '@devvit/web/client';
import { QuizData, QuizDataWithoutExplanation, QuizFeedbackResponse } from "../shared/api"
import { Quiz } from './components/Quiz';
import { QuizFeedback } from './components/QuizFeedback';

interface CultureQuizData {
  authorId?: string;
  authorName?: string;
  originalPostId?: string;
}

export function App() {
  const { userId, postId, postData } = context;

  const { originalPostId, authorId } = postData as CultureQuizData;

  const [quizFeedback, setQuizFeedback] = useState<QuizFeedbackResponse | null>()
  const [quizFeedbackLoading, setQuizFeedbackLoading] = useState<boolean>(false)

  const [quizData, setQuizData] = useState<QuizDataWithoutExplanation | null>()
  const [quizDataLoading, setQuizDataLoading] = useState<boolean | null>()
  const [quizDataError, setQuizDataError] = useState<string | null>()
  const [isExpiredQuiz, setIsExpiredQuiz] = useState<boolean>(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setQuizFeedbackLoading(true)
    const formData = new FormData(e.currentTarget);

    const userAnswers: Record<string, string> = {};

    formData.forEach((value, key) => {
      userAnswers[key] = value.toString();
    });

    try {
      const request = await fetch(`/api/quiz/submit`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          quizPostId: postId,
          userAnswers: userAnswers,
          originalPostId
        })
      });

      const responseData = await request.json();
      if (request.status === 410 || responseData.status === "expired") {
        setIsExpiredQuiz(true);
        setQuizFeedbackLoading(false);
        return;
      }
      setQuizFeedback(responseData)
      if (responseData.status === "failed") {
        showToast(responseData.message);
      } else if (responseData.status === "success") {
        showToast("Success! Post verified.");
      }
      setQuizFeedbackLoading(false)

    } catch (err) {
      console.error(err);
      if (err instanceof Error) {
        showToast(err.message);
      }
      setQuizFeedbackLoading(false)
    }
  }

  useEffect(() => {
    async function initQuiz() {
      try {
        setQuizDataLoading(true)
        const request = await fetch(`/api/quiz`)
        const jsonResponse = await request.json()

        if (request.status === 410 || jsonResponse.status === "expired") {
          setIsExpiredQuiz(true)
          setQuizDataLoading(false)
        } else if (request.ok) {
          setQuizData(jsonResponse as QuizData)
          setQuizDataLoading(false)

        } else {
          const errorMessage = jsonResponse.message || "Failed to fetch quiz data"
          setQuizDataError(errorMessage)
          setQuizDataLoading(false)

        }

      } catch (err) {
        if (err instanceof Error) {
          showToast(err.message)
          setQuizDataError(err.message)
        }
        setQuizDataLoading(false)
      }
    }
    void initQuiz()
  }, [postId])

  useEffect(() => {
    if (quizDataError) {
      showToast(quizDataError)
    }
  }, [quizDataError])

  if (isExpiredQuiz) {
    return (
      <div className="flex relative flex-col justify-center items-center min-h-screen gap-4 bg-white dark:bg-gray-900">
        <img
          className="object-contain w-1/2 max-w-62.5 mx-auto"
          src="/closed.jpg"
          alt="Expired"
        />
        <div className="flex flex-col items-center gap-2 px-6 text-center">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Quiz Link Expired
          </h1>
          <p className="text-base text-gray-600 dark:text-gray-400 max-w-md">
            This quiz link was valid for 12 hours. Your post was not published. You may submit a new post to receive a fresh quiz.
          </p>
        </div>
      </div>
    );
  }

  if (userId != authorId) {
    return <div>
      <p>You are not authorized to take this quiz</p>
    </div>
  }

  if (quizDataLoading) {
    return (
      <div className='flex relative flex-col justify-center items-center min-h-screen gap-4 bg-white dark:bg-gray-900'>
        <div className="w-full max-w-xs sm:max-w-sm md:max-w-md">
          <img src="/loading.gif" alt="Quiz Failed" className="w-full h-auto object-contain mx-auto" />
        </div>
      </div>
    )
  }

  if (!quizData) {
    return <div>
      <h1>Unable to load quiz</h1>
    </div>
  }

  if (quizFeedback) {
    return <QuizFeedback feedback={quizFeedback.feedbackData} />
  }

  return <Quiz handleSubmit={handleSubmit} quizData={quizData} quizFeedbackLoading={quizFeedbackLoading} />

};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
