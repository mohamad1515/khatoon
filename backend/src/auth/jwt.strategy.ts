import { Injectable } from "@nestjs/common";
import { PassportStrategy } from "@nestjs/passport";
import { ExtractJwt, Strategy } from "passport-jwt";
import type { Request } from "express";
import { environmentSchema } from "@khatoon/shared";
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    const env = environmentSchema.parse(process.env);
    super({ jwtFromRequest: ExtractJwt.fromExtractors([(request: Request) => request?.cookies?.khatoon_access ?? null, ExtractJwt.fromAuthHeaderAsBearerToken()]), ignoreExpiration: false, secretOrKey: env.ACCESS_TOKEN_SECRET });
  }
  validate(payload: { sub: string; email: string }) { return { sub: payload.sub, email: payload.email }; }
}
