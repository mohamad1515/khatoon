import { Module } from "@nestjs/common";
import { JwtModule } from "@nestjs/jwt";
import { PassportModule } from "@nestjs/passport";
import { environmentSchema } from "@khatoon/shared";
import { AuthController } from "./auth.controller";
import { AuthService } from "./auth.service";
import { JwtStrategy } from "./jwt.strategy";
import { AuthRateLimitGuard } from "./auth-rate-limit.guard";
@Module({
  imports: [PassportModule, JwtModule.register({ secret: environmentSchema.parse(process.env).ACCESS_TOKEN_SECRET, signOptions: { expiresIn: "15m" } })],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy, AuthRateLimitGuard],
})
export class AuthModule {}
