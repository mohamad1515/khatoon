import { Module } from "@nestjs/common";
import { AuthModule } from "./auth/auth.module";
import { DatabaseModule } from "./db/database.module";
import { HealthController } from "./health.controller";
import { CatalogModule } from "./catalog/catalog.module";
import { CartModule } from "./cart/cart.module";
import { OrdersModule } from "./orders/orders.module";
import { AdminModule } from "./admin/admin.module";
import { ReviewsModule } from "./reviews/reviews.module";
import { QuestionsModule } from "./questions/questions.module";
import { AuditModule } from "./audit/audit.module";
import { SettingsModule } from "./settings/settings.module";
import { ContentModule } from "./content/content.module";
import { UploadsModule } from "./uploads/uploads.module";
@Module({ imports: [DatabaseModule, AuthModule, CatalogModule, CartModule, OrdersModule, AdminModule, ReviewsModule, QuestionsModule, AuditModule, SettingsModule, ContentModule, UploadsModule], controllers: [HealthController] })
export class AppModule {}
