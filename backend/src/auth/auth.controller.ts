import { Controller, Get, Post, Body, UseGuards, Request, Res } from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";
import { loginRequestSchema, registerRequestSchema } from "@khatoon/shared";
import type { Request as ExpressRequest, Response } from "express";
import { AuthService } from "./auth.service";
import { JwtAuthGuard } from "./jwt-auth.guard";
@ApiTags("auth")
@Controller("auth")
export class AuthController {
  constructor(private readonly auth: AuthService) {}
  @Post("register") @ApiOperation({ summary: "Create a customer account" })
  async register(@Body() body: unknown, @Res({ passthrough: true }) response: Response) { const result = await this.auth.register(registerRequestSchema.parse(body)); this.setCookie(response, result.accessToken); return { user: result.user }; }
  @Post("login") @ApiOperation({ summary: "Login with email and password" })
  async login(@Body() body: unknown, @Res({ passthrough: true }) response: Response) { const result = await this.auth.login(loginRequestSchema.parse(body)); this.setCookie(response, result.accessToken); return { user: result.user }; }
  @Post("logout") @ApiOperation({ summary: "Clear the access token cookie" })
  logout(@Res({ passthrough: true }) response: Response) { response.clearCookie("khatoon_access", { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/" }); return { success: true }; }
  @Get("me") @UseGuards(JwtAuthGuard) @ApiBearerAuth()
  @ApiOperation({ summary: "Get the current account profile" })
  me(@Request() request: ExpressRequest & { user: { sub: string } }) { return this.auth.profile(request.user.sub); }
  private setCookie(response: Response, token: string) { response.cookie("khatoon_access", token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 15 * 60 * 1000 }); }
}
