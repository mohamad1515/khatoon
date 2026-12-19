export type ReviewStatus = "pending" | "approved" | "rejected";

export const REVIEW_STATUSES: readonly ReviewStatus[] = ["pending", "approved", "rejected"];

export function isValidRating(value: number): boolean {
  return Number.isInteger(value) && value >= 1 && value <= 5;
}

export function summarizeRatings(ratings: number[]): { count: number; averageRating: number | null } {
  if (!ratings.length) return { count: 0, averageRating: null };
  const total = ratings.reduce((sum, rating) => sum + rating, 0);
  return { count: ratings.length, averageRating: Math.round((total / ratings.length) * 10) / 10 };
}

export function getReviewSubmissionError(input: {
  hasPurchased: boolean;
  alreadyReviewed: boolean;
}): "purchase-required" | "already-reviewed" | null {
  if (!input.hasPurchased) return "purchase-required";
  if (input.alreadyReviewed) return "already-reviewed";
  return null;
}
