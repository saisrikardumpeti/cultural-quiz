import { FormEvent } from "react";
import { QuizDataWithoutExplanation, QuizQuestionWithoutExplanation } from "../../shared/api";

interface QuizProps {
  handleSubmit: (e: FormEvent<HTMLFormElement>) => void;
  quizData: QuizDataWithoutExplanation;
  quizFeedbackLoading: boolean
}

export function Quiz(props: QuizProps) {
  const { handleSubmit, quizData, quizFeedbackLoading } = props
  return <div className="flex relative flex-col justify-center items-center min-h-screen gap-4 bg-white dark:bg-gray-900">
    <h1 className="lg:max-w-4xl md:max-w-2xl max-w-md text-4xl font-bold text-center text-gray-900 dark:text-white">{quizData.quizTitle}</h1>
    <form onSubmit={handleSubmit} className='p-2'>
      {
        quizData.questions.map((el) => renderField(el))
      }
      <button className="flex items-center justify-center bg-[#d93900] dark:bg-orange-600 text-white w-full h-10 rounded-full cursor-pointer transition-colors px-4 hover:bg-[#c23300] dark:hover:bg-orange-700" type="submit" disabled={quizFeedbackLoading}>{quizFeedbackLoading ? "Verifying" : "Verify"}</button>
    </form>
  </div>
}

function renderField(quizQuestion: QuizQuestionWithoutExplanation) {
  switch (quizQuestion.questionType) {
    case "TRUE_FALSE":
      return (
        <div key={quizQuestion.id} className="w-full lg:max-w-4xl md:max-w-2xl max-w-md p-4 mb-4 border border-gray-200 dark:border-gray-700 rounded-lg">
          <p className="font-semibold text-gray-900 dark:text-white mb-2">
            {quizQuestion.question}
          </p>
          <div className="flex flex-col gap-2">
            {quizQuestion.questionChoices.map((choice, index) => {
              const inputId = `q-${quizQuestion.id}-${index}`;
              return (
                <label
                  key={choice}
                  htmlFor={inputId}
                  className="flex items-center gap-2 text-gray-700 dark:text-gray-300 cursor-pointer p-2 rounded hover:bg-gray-50 dark:hover:bg-gray-800"
                >
                  <input
                    type="radio"
                    id={inputId}
                    name={`question-${quizQuestion.id}`}
                    value={choice}
                    className="w-4 h-4 text-orange-600 bg-gray-100 border-gray-300 focus:ring-orange-500 dark:focus:ring-orange-600 dark:ring-offset-gray-800 dark:bg-gray-700 dark:border-gray-600"
                    required
                  />
                  <span>{choice}</span>
                </label>
              );
            })}
          </div>
        </div>
      );

    case "MCQ":
      return (
        <div key={quizQuestion.id} className="w-full lg:max-w-4xl md:max-w-2xl max-w-md p-4 mb-4 border border-gray-200 dark:border-gray-700 rounded-lg">
          <p className="font-semibold text-gray-900 dark:text-white mb-2">
            {quizQuestion.question}
          </p>
          <div className="flex flex-col gap-2">
            {quizQuestion.questionChoices.map((choice, index) => {
              const inputId = `q-${quizQuestion.id}-${index}`;
              return (
                <label
                  key={choice}
                  htmlFor={inputId}
                  className="flex items-center gap-2 text-gray-700 dark:text-gray-300 cursor-pointer p-2 rounded hover:bg-gray-50 dark:hover:bg-gray-800"
                >
                  <input
                    type="radio"
                    id={inputId}
                    name={`question-${quizQuestion.id}`}
                    value={choice}
                    className="w-4 h-4 text-orange-600 bg-gray-100 border-gray-300 focus:ring-orange-500 dark:focus:ring-orange-600 dark:ring-offset-gray-800 dark:bg-gray-700 dark:border-gray-600"
                    required
                  />
                  <span>{choice}</span>
                </label>
              );
            })}
          </div>
        </div>
      );

    default:
      return null;
  }
}
