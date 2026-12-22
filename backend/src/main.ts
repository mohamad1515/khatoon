import "./load-env";
import { NestFactory } from "@nestjs/core";
import type { NestExpressApplication } from "@nestjs/platform-express";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import { environmentSchema } from "@khatoon/shared";
import { AppModule } from "./app.module";
import { cookieParser } from "./cookie-parser-interop";
import { SafeExceptionFilter } from "./safe-exception.filter";
import { requestLoggingMiddleware } from "./logging/request-logging.middleware";
import { resolveUploadDir } from "./uploads/upload-rules";
import type { NextFunction, Request, Response } from "express";
async function bootstrap() {
  const env = environmentSchema.parse(process.env);
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  app.setGlobalPrefix("api/v1");
  app.use(requestLoggingMiddleware);
  app.use(cookieParser());
  app.useStaticAssets(resolveUploadDir(), {
    prefix: "/uploads/",
    index: false,
    dotfiles: "deny",
    setHeaders: (response) => {
      response.setHeader("X-Content-Type-Options", "nosniff");
    },
  });
  app.enableCors({ origin: env.FRONTEND_URL, credentials: true, exposedHeaders: ["x-request-id"] });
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
