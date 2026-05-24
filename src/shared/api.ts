export type QuizQuestion = {
  id: string;
  question: string;
  questionType: "MCQ" | "TRUE_FALSE";
  correctAnswer: string;
  questionChoices: string[] | ["True", "False"];
  explanation: string;
}

export type QuizFeedbackResponse = {
  status: string;
  message: string;
  feedbackData: QuizFeedback
}

export type QuizQuestionFeedback = QuizQuestion & {
  isCorrect: boolean;
  optionSelected: string;
}

export type QuizQuestionWithoutExplanation = Omit<QuizQuestion, "explanation" | "correctAnswer">

export type QuizDataWithoutExplanation = {
  quizTitle: string;
  quizDescription: string;
  totalQuestions: number,
  questions: QuizQuestionWithoutExplanation[]
}

export type QuizFeedback = {
  quizTitle: string;
  quizDescription: string;
  totalQuestions: number;
  verdict: "passed" | "failed";
  questions: QuizQuestionFeedback[]
}

export type QuizStatus = "pending" | "passed" | "failed" | "expired";

export type QuizData = {
  quizTitle: string;
  quizDescription: string;
  totalQuestions: number,
  questions: QuizQuestion[];
  createdAt?: number;
  expiresAt?: number;
  originalPostId?: string;
}

export type MappedRules = {
  shortName: string;
  description: string;
}
