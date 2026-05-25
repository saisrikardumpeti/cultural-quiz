import './index.css';

import { navigateTo, showToast } from '@devvit/web/client';
import { context, requestExpandedMode } from '@devvit/web/client';
import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';

interface CultureQuizData {
  authorId?: string;
  authorName?: string;
  originalPostId?: string;
}

type QuizStatusResponse = {
  status: "error" | "success" | "expired";
  quizStatus: "pending" | "passed" | "failed" | "expired";
  message: string;
}
export function Splash() {
  const { userId, postData, subredditName } = context;
  const [quizStatus, setQuizStatus] = useState<QuizStatusResponse | null>()
  const [quizStatusLoading, setQuizStatusLoading] = useState<boolean>(true)

  useEffect(() => {
    async function quizStatus() {
      try {
        setQuizStatusLoading(true)
        const request = await fetch(`/api/status`)
        const jsonResponse = await request.json()

        if (request.status === 410 || jsonResponse.status === "expired" || jsonResponse.quizStatus === "expired") {
          setQuizStatus({
            status: "expired",
            quizStatus: "expired",
            message: "Quiz link expired."
          });
          setQuizStatusLoading(false);
        } else if (request.ok) {
          setQuizStatus(jsonResponse)
          setQuizStatusLoading(false)

        } else {
          const errorMessage = jsonResponse.message || "Failed to fetch quiz status"
          showToast(errorMessage)
          setQuizStatusLoading(false)
        }
      } catch (err) {
        console.log(err)
        if (err instanceof Error) {
          showToast(err.message)
        } else {
          showToast("something went wrong")
        }
      }
    }
    void quizStatus()
  }, [])
  const quizInfo = postData as CultureQuizData;

  if (userId != quizInfo.authorId) { // not authorized another has obtained the quiz link
    return (
      <div className="flex relative flex-col justify-center items-center min-h-screen gap-4 bg-white dark:bg-gray-900">
        <img
          className="object-contain w-1/2 max-w-62.5 mx-auto"
          src="/closed.jpg"
          alt="Closed"
        />
        <div className="flex flex-col items-center gap-2 px-6 text-center max-w-md">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Quiz Access Restricted
          </h1>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            To keep verification secure, Culture Quizzes can only be completed by the author of the post. If you're looking for our community feed, click the button below to head back!
          </p>
        </div>
        <button
          className="flex items-center justify-center bg-[#d93900] dark:bg-orange-600 text-white w-auto h-10 rounded-full cursor-pointer transition-colors px-4 hover:bg-[#c23300] dark:hover:bg-orange-700"
          onClick={() => navigateTo(`https://developers.reddit.com/${subredditName}`)}
        >
          Go back to subreddit
        </button>
      </div>
    )
  }

  if (quizStatusLoading) {
    return (
      <div className='flex relative flex-col justify-center items-center min-h-screen gap-4 bg-white dark:bg-gray-900'>
        <div className="w-full max-w-xs sm:max-w-sm md:max-w-md">
          <img src="/loading.gif" alt="Quiz Failed" className="w-full h-auto object-contain mx-auto" />
        </div>
      </div>
    )
  }

  if (quizStatus?.quizStatus === "failed") {
    return (
      <div className="flex relative flex-col justify-center items-center min-h-screen gap-4 bg-white dark:bg-gray-900">
        <img
          className="object-contain w-1/2 max-w-62.5 mx-auto"
          src="/failed.gif"
          alt="failed"
        />
        <div className="flex flex-col items-center gap-2 px-6 text-center max-w-md">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Almost There! Culture Check Failed ✏️
          </h1>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            To keep our community high-quality, please review our guidelines. Don't worry—you can simply submit your post again to receive a fresh quiz link!
          </p>
        </div>
      </div>
    )
  }

  if (quizStatus?.quizStatus === "expired" || quizStatus?.status === "expired") {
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

  if (quizStatus?.quizStatus === "passed") {
    return (
      <div className="flex relative flex-col justify-center items-center min-h-screen gap-4 bg-white dark:bg-gray-900">
        <img
          className="object-contain w-1/2 max-w-62.5 mx-auto"
          src="/passed.gif"
          alt="passed"
        />
        <div className="flex flex-col items-center gap-2 px-6 text-center max-w-md">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Verification Successful! 🎉
          </h1>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Your post has been approved and is now live! We've also granted you the "Cultural Contributor" user flair. Welcome as an official contributor!
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex relative flex-col justify-center items-center min-h-screen gap-4 bg-white dark:bg-gray-900">
      <img
        className="object-contain w-1/2 max-w-62.5 mx-auto"
        src="/open.jpg"
        alt="Open"
      />
      <div className="flex flex-col items-center gap-2 px-6 text-center max-w-md">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Welcome to r/{subredditName} Culture Check!
        </h1>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          To publish your post, take a quick 1-minute quiz about our community rules. Once you pass, your post is automatically approved, and you'll earn the exclusive "Cultural Contributor" user flair!
        </p>
      </div>
      <button
        className="flex items-center justify-center bg-[#d93900] dark:bg-orange-600 text-white w-auto h-10 rounded-full cursor-pointer transition-colors px-4 hover:bg-[#c23300] dark:hover:bg-orange-700"
        onClick={(e) => requestExpandedMode(e.nativeEvent, 'game')}
      >
        Start quiz
      </button>
    </div>
  );
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Splash />
  </StrictMode>
);
