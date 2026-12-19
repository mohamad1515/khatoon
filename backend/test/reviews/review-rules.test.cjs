const assert = require("node:assert/strict");
const { test } = require("node:test");
const {
  isValidRating,
  summarizeRatings,
  getReviewSubmissionError,
} = require("../../dist/reviews/review-rules.js");

test("accepts only whole-number ratings between one and five", () => {
  assert.equal(isValidRating(1), true);
  assert.equal(isValidRating(5), true);
  assert.equal(isValidRating(0), false);
  assert.equal(isValidRating(6), false);
  assert.equal(isValidRating(3.5), false);
});

test("summarizes approved ratings with a one-decimal average", () => {
  assert.deepEqual(summarizeRatings([]), { count: 0, averageRating: null });
  assert.deepEqual(summarizeRatings([5, 4, 4]), { count: 3, averageRating: 4.3 });
  assert.deepEqual(summarizeRatings([5]), { count: 1, averageRating: 5 });
});

test("only buyers can submit a review and each buyer reviews once", () => {
  assert.equal(getReviewSubmissionError({ hasPurchased: false, alreadyReviewed: false }), "purchase-required");
  assert.equal(getReviewSubmissionError({ hasPurchased: true, alreadyReviewed: true }), "already-reviewed");
  assert.equal(getReviewSubmissionError({ hasPurchased: true, alreadyReviewed: false }), null);
});
