import "dotenv/config";
import { NestFactory } from "@nestjs/core";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import { environmentSchema } from "@khatoon/shared";
import { AppModule } from "./app.module";
import { cookieParser } from "./cookie-parser-interop";
import { SafeExceptionFilter } from "./safe-exception.filter";
import type { NextFunction, Request, Response } from "express";
async function bootstrap() {
  const env = environmentSchema.parse(process.env);
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix("api/v1");
  app.use(cookieParser());
  app.enableCors({ origin: env.FRONTEND_URL, credentials: true });
  app.use((request: Request, response: Response, next: NextFunction) => {
    if (!["POST", "PUT", "PATCH", "DELETE"].includes(request.method)) {
      next();
      return;
    }
    const origin = request.headers.origin;
    if (origin && origin !== env.FRONTEND_URL) {
      response.status(403).json({ statusCode: 403, message: "Origin درخواست مجاز نیست" });
      return;
    }
    next();
  });
  app.useGlobalFilters(new SafeExceptionFilter());
  const config = new DocumentBuilder().setTitle("Khatoon API").setDescription("REST API فروشگاه خاتون").setVersion("1.0").addCookieAuth("khatoon_access").build();
  SwaggerModule.setup("api/docs", app, SwaggerModule.createDocument(app, config));
  await app.listen(env.PORT);
}
void bootstrap();
