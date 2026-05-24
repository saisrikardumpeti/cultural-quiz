import { QuizFeedback as QuizFeedbackType, QuizQuestionFeedback } from "../../shared/api";

interface QuizFeedbackProps {
  feedback: QuizFeedbackType;
}

export function QuizFeedback({ feedback }: QuizFeedbackProps) {
  return (
    <div className="flex relative flex-col justify-center items-center min-h-screen gap-6 bg-white dark:bg-gray-900 p-4">
      <h1 className="lg:max-w-4xl md:max-w-2xl max-w-md text-4xl font-bold text-center text-gray-900 dark:text-white">
        {feedback.quizTitle}
      </h1>

      <main className="w-full max-w-2xl flex flex-col items-center justify-center gap-y-6">

        <div className="w-full max-w-xs sm:max-w-sm md:max-w-md">
          {feedback.verdict === 'failed' ? (
            <img src="/failed.gif" alt="Quiz Failed" className="w-full h-auto object-contain mx-auto" />
          ) : (
            <img src="/passed.gif" alt="Quiz Passed" className="w-full h-auto object-contain mx-auto" />
          )}
        </div>

        <div className="w-full flex flex-col items-center gap-4">
          {feedback.questions.map((el, index) => (
            <QuizFeedbackCard key={index} item={el} />
          ))}
        </div>
      </main>
    </div>
  );
}
function QuizFeedbackCard({ item }: { item: QuizQuestionFeedback }) {
  const { isCorrect } = item;
  return (
    <div key={item.id} className=" w-full lg:max-w-4xl md:max-w-2xl max-w-md p-4 mb-4 border border-gray-200 dark:border-gray-700 rounded-lg space-y-4">
      <p className="lg:max-w-4xl gap-x-2 md:max-w-2xl max-w-md text-2xl font-bold text-left text-gray-900 dark:text-white">
        {item.question}
        {
          isCorrect ?
            <span className="ml-1 py-1 px-2 bg-green-700 h-fit text-lg text-nowrap w-fit text-white font-bold rounded-2xl">Correct Answer!</span>
            : <span className="ml-1 py-1 px-2 bg-red-500 h-fit text-lg text-nowrap w-fit text-white font-bold rounded-2xl">Wrong Answer!</span>
        }
      </p>
      <div className={`border ${isCorrect ? "border-green-500 bg-green-600/40" : "border-red-500 bg-red-600/40"} p-2 rounded-lg`}>
        <p className="lg:max-w-4xl md:max-w-2xl max-w-md text-lg text-left text-gray-900 dark:text-white ">
          Your Answer: {item.question}
        </p>
      </div>
      <div className="border border-orange-500 bg-orange-600/40 p-2 rounded-lg">
        <p className="lg:max-w-4xl md:max-w-2xl max-w-md text-lg text-left text-gray-900 dark:text-white ">
          Explanation: {item.explanation}
        </p>
      </div>
    </div >
  )
}
