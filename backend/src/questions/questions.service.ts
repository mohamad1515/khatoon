import { BadRequestException, Inject, Injectable, NotFoundException } from "@nestjs/common";
import { and, desc, eq } from "drizzle-orm";
import type { QuestionAnswer, QuestionInput, QuestionModeration } from "@khatoon/shared";
import { DATABASE } from "../db/database.module";
import type { AppDatabase } from "../db/database";
import { catalogProducts } from "../catalog/catalog.schema";
import { users } from "../users/users.schema";
import { getQuestionAnswerError, getQuestionSubmissionError, normalizeQuestionText, summarizeQuestions } from "./questions-rules";
import { productQuestions } from "./questions.schema";

@Injectable()
export class QuestionsService {
  constructor(@Inject(DATABASE) private readonly db: AppDatabase) {}

  private async ensurePublishedProduct(slug: string) {
    const [product] = await this.db
      .select({ slug: catalogProducts.slug, name: catalogProducts.name })
      .from(catalogProducts)
      .where(and(eq(catalogProducts.slug, slug), eq(catalogProducts.isPublished, true)))
      .limit(1);
    if (!product) throw new NotFoundException("محصول یافت نشد");
    return product;
  }

  async getProductQuestions(slug: string) {
    await this.ensurePublishedProduct(slug);
    const rows = await this.db
      .select({
        id: productQuestions.id,
        productSlug: productQuestions.productSlug,
        question: productQuestions.question,
        answer: productQuestions.answer,
        answeredAt: productQuestions.answeredAt,
        createdAt: productQuestions.createdAt,
        authorName: users.fullName,
      })
      .from(productQuestions)
      .innerJoin(users, eq(productQuestions.userId, users.id))
      .where(and(eq(productQuestions.productSlug, slug), eq(productQuestions.status, "approved")))
      .orderBy(desc(productQuestions.createdAt));

    return { questions: rows, summary: summarizeQuestions(rows) };
  }

  async createProductQuestion(userId: string, slug: string, input: QuestionInput) {
    const product = await this.ensurePublishedProduct(slug);
    const error = getQuestionSubmissionError(input.question);
    if (error === "too-short") throw new BadRequestException("متن پرسش باید حداقل ۱۰ کاراکتر باشد");
    if (error === "too-long") throw new BadRequestException("متن پرسش نباید بیشتر از ۱۰۰۰ کاراکتر باشد");

    const [author] = await this.db
      .select({ fullName: users.fullName })
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);
    if (!author) throw new NotFoundException("کاربر یافت نشد");

    const [question] = await this.db.insert(productQuestions).values({
      productSlug: slug,
      userId,
      question: normalizeQuestionText(input.question),
    }).returning();
    return {
      id: question.id,
      productSlug: question.productSlug,
      productName: product.name,
      question: question.question,
      status: question.status,
      answer: question.answer,
      answeredAt: question.answeredAt,
      authorName: author.fullName,
      createdAt: question.createdAt,
    };
  }

  async getAdminQuestions() {
    return this.db
      .select({
        id: productQuestions.id,
        productSlug: productQuestions.productSlug,
        productName: catalogProducts.name,
        userId: productQuestions.userId,
        authorName: users.fullName,
        authorEmail: users.email,
        question: productQuestions.question,
        answer: productQuestions.answer,
        answeredAt: productQuestions.answeredAt,
        status: productQuestions.status,
        createdAt: productQuestions.createdAt,
      })
      .from(productQuestions)
      .innerJoin(users, eq(productQuestions.userId, users.id))
      .innerJoin(catalogProducts, eq(productQuestions.productSlug, catalogProducts.slug))
      .orderBy(desc(productQuestions.createdAt));
  }

  async updateQuestionStatus(id: string, input: QuestionModeration) {
    const [question] = await this.db
      .update(productQuestions)
      .set({ status: input.status, updatedAt: new Date() })
      .where(eq(productQuestions.id, id))
      .returning();
    if (!question) throw new NotFoundException("پرسش یافت نشد");
    return { id: question.id, status: question.status, updatedAt: question.updatedAt };
  }

  async answerQuestion(id: string, input: QuestionAnswer) {
    const error = getQuestionAnswerError(input.answer);
    if (error === "too-short") throw new BadRequestException("متن پاسخ باید حداقل ۲ کاراکتر باشد");
    if (error === "too-long") throw new BadRequestException("متن پاسخ نباید بیشتر از ۱۰۰۰ کاراکتر باشد");

    const [existing] = await this.db
      .select({ id: productQuestions.id, status: productQuestions.status })
      .from(productQuestions)
      .where(eq(productQuestions.id, id))
      .limit(1);
    if (!existing) throw new NotFoundException("پرسش یافت نشد");
    if (existing.status === "rejected") throw new BadRequestException("برای پرسش ردشده امکان ثبت پاسخ نیست");

    const answeredAt = new Date();
    const [question] = await this.db
      .update(productQuestions)
      .set({ answer: normalizeQuestionText(input.answer), answeredAt, updatedAt: answeredAt })
      .where(eq(productQuestions.id, id))
      .returning();
    return {
      id: question.id,
      status: question.status,
      answer: question.answer,
      answeredAt: question.answeredAt,
      updatedAt: question.updatedAt,
    };
  }
}
