export type QuestionStatus = "pending" | "approved" | "rejected";

export const QUESTION_STATUSES: readonly QuestionStatus[] = ["pending", "approved", "rejected"];
export const QUESTION_MIN_LENGTH = 10;
export const QUESTION_MAX_LENGTH = 1000;
export const ANSWER_MIN_LENGTH = 2;
export const ANSWER_MAX_LENGTH = 1000;

export function normalizeQuestionText(value: string): string {
  return value.replace(/\r\n/g, "\n").trim().replace(/[ \t]{2,}/g, " ");
}

export function getQuestionSubmissionError(question: string): "too-short" | "too-long" | null {
  const length = normalizeQuestionText(question).length;
  if (length < QUESTION_MIN_LENGTH) return "too-short";
  if (length > QUESTION_MAX_LENGTH) return "too-long";
  return null;
}

export function getQuestionAnswerError(answer: string): "too-short" | "too-long" | null {
  const length = normalizeQuestionText(answer).length;
  if (length < ANSWER_MIN_LENGTH) return "too-short";
  if (length > ANSWER_MAX_LENGTH) return "too-long";
  return null;
}

export function isQuestionPublic(status: QuestionStatus): boolean {
  return status === "approved";
}

export function summarizeQuestions(questions: Array<{ answer: string | null }>): { count: number; answeredCount: number } {
  return {
    count: questions.length,
    answeredCount: questions.filter((item) => Boolean(item.answer && normalizeQuestionText(item.answer).length > 0)).length,
  };
}
