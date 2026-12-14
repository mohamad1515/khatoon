import { Controller, Get, Post, Body, UseGuards, Request, Res } from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";
import { forgotPasswordRequestSchema, loginRequestSchema, registerRequestSchema, resetPasswordRequestSchema, verifyEmailRequestSchema } from "@khatoon/shared";
import type { Request as ExpressRequest, Response } from "express";
import { AuthService } from "./auth.service";
import { JwtAuthGuard } from "./jwt-auth.guard";
import { AuthRateLimitGuard } from "./auth-rate-limit.guard";
@ApiTags("auth")
@Controller("auth")
export class AuthController {
  constructor(private readonly auth: AuthService) {}
  @Post("register") @UseGuards(AuthRateLimitGuard) @ApiOperation({ summary: "Create a customer account" })
  async register(@Body() body: unknown, @Res({ passthrough: true }) response: Response) { const result = await this.auth.register(registerRequestSchema.parse(body)); this.setAccessCookie(response, result.accessToken); this.setRefreshCookie(response, result.refreshToken); return { user: result.user }; }
  @Post("login") @UseGuards(AuthRateLimitGuard) @ApiOperation({ summary: "Login with email and password" })
  async login(@Body() body: unknown, @Res({ passthrough: true }) response: Response) { const result = await this.auth.login(loginRequestSchema.parse(body)); this.setAccessCookie(response, result.accessToken); this.setRefreshCookie(response, result.refreshToken); return { user: result.user }; }
  @Post("logout") @ApiOperation({ summary: "Clear the access token cookie" })
  async logout(@Request() request: ExpressRequest, @Res({ passthrough: true }) response: Response) {
    await this.auth.logout(request.cookies?.khatoon_refresh);
    response.clearCookie("khatoon_access", { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/" });
    response.clearCookie("khatoon_refresh", { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/api/v1/auth" });
    return { success: true };
  }
  @Post("refresh") @UseGuards(AuthRateLimitGuard)
  @ApiOperation({ summary: "Rotate the refresh session and issue a new access token" })
  async refresh(@Request() request: ExpressRequest, @Res({ passthrough: true }) response: Response) {
    const result = await this.auth.refresh(request.cookies?.khatoon_refresh);
    this.setAccessCookie(response, result.accessToken);
    this.setRefreshCookie(response, result.refreshToken);
    return { success: true };
  }
  @Post("verify-email")
  verifyEmail(@Body() body: unknown) { return this.auth.verifyEmail(verifyEmailRequestSchema.parse(body).token); }
  @Post("verification/request")
  @UseGuards(JwtAuthGuard)
  requestVerification(@Request() request: ExpressRequest & { user: { sub: string } }) { return this.auth.requestVerification(request.user.sub); }
  @Post("forgot-password") @UseGuards(AuthRateLimitGuard)
  forgotPassword(@Body() body: unknown) { return this.auth.forgotPassword(forgotPasswordRequestSchema.parse(body).email); }
  @Post("reset-password") @UseGuards(AuthRateLimitGuard)
  resetPassword(@Body() body: unknown) { const input = resetPasswordRequestSchema.parse(body); return this.auth.resetPassword(input.token, input.password); }
  @Get("me") @UseGuards(JwtAuthGuard) @ApiBearerAuth()
  @ApiOperation({ summary: "Get the current account profile" })
  me(@Request() request: ExpressRequest & { user: { sub: string } }) { return this.auth.profile(request.user.sub); }
  private setAccessCookie(response: Response, token: string) { response.cookie("khatoon_access", token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 15 * 60 * 1000 }); }
  private setRefreshCookie(response: Response, token: string) { response.cookie("khatoon_refresh", token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/api/v1/auth", maxAge: 30 * 24 * 60 * 60 * 1000 }); }
}
