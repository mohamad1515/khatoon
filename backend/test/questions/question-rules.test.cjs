const assert = require("node:assert/strict");
const { test } = require("node:test");
const {
  ANSWER_MAX_LENGTH,
  QUESTION_MAX_LENGTH,
  getQuestionAnswerError,
  getQuestionSubmissionError,
  isQuestionPublic,
  normalizeQuestionText,
  summarizeQuestions,
} = require("../../dist/questions/questions-rules.js");

test("normalizes question text while keeping line breaks", () => {
  assert.equal(normalizeQuestionText("  این محصول   چقدر تند است؟  "), "این محصول چقدر تند است؟");
  assert.equal(normalizeQuestionText("خط اول\r\nخط دوم"), "خط اول\nخط دوم");
});

test("validates question text length after normalization", () => {
  assert.equal(getQuestionSubmissionError("کوتاه"), "too-short");
  assert.equal(getQuestionSubmissionError("   این پرسش به اندازهٔ کافی بلند است   "), null);
  assert.equal(getQuestionSubmissionError("ا".repeat(QUESTION_MAX_LENGTH + 1)), "too-long");
});

test("validates answer text length after normalization", () => {
  assert.equal(getQuestionAnswerError(" "), "too-short");
  assert.equal(getQuestionAnswerError("بله، این محصول تند است."), null);
  assert.equal(getQuestionAnswerError("پ".repeat(ANSWER_MAX_LENGTH + 1)), "too-long");
});

test("only approved questions are public", () => {
  assert.equal(isQuestionPublic("approved"), true);
  assert.equal(isQuestionPublic("pending"), false);
  assert.equal(isQuestionPublic("rejected"), false);
});

test("summarizes published questions and counts answered ones", () => {
  assert.deepEqual(summarizeQuestions([]), { count: 0, answeredCount: 0 });
  assert.deepEqual(summarizeQuestions([{ answer: null }, { answer: "پاسخ خاتون" }, { answer: "   " }]), { count: 3, answeredCount: 1 });
});
