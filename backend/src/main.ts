import "dotenv/config";
import { NestFactory } from "@nestjs/core";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import { environmentSchema } from "@khatoon/shared";
import { AppModule } from "./app.module";
import { cookieParser } from "./cookie-parser-interop";
async function bootstrap() {
  const env = environmentSchema.parse(process.env);
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix("api/v1");
  app.use(cookieParser());
  app.enableCors({ origin: env.FRONTEND_URL, credentials: true });
  const config = new DocumentBuilder().setTitle("Khatoon API").setDescription("REST API فروشگاه خاتون").setVersion("1.0").addCookieAuth("khatoon_access").build();
  SwaggerModule.setup("api/docs", app, SwaggerModule.createDocument(app, config));
  await app.listen(env.PORT);
}
void bootstrap();
