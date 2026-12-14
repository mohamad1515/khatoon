import { Controller, Get } from "@nestjs/common";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import { healthResponseSchema } from "@khatoon/shared";
@ApiTags("health")
@Controller("health")
export class HealthController {
  @Get()
  @ApiOperation({ summary: "Health check" })
  health() { return healthResponseSchema.parse({ status: "ok", timestamp: new Date().toISOString() }); }
}
