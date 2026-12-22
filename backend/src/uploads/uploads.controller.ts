import { BadRequestException, Controller, Post, Request, UploadedFile, UseGuards, UseInterceptors } from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { ApiBearerAuth, ApiConsumes, ApiOperation, ApiTags } from "@nestjs/swagger";
import type { Request as ExpressRequest } from "express";
import { IMAGE_UPLOAD_MAX_BYTES, environmentSchema } from "@khatoon/shared";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { PermissionGuard } from "../auth/permission.guard";
import { RequirePermission } from "../auth/permission.decorator";
import type { UploadedImageFile } from "./upload-rules";
import { UploadsService } from "./uploads.service";

@ApiTags("uploads")
@Controller("admin/uploads")
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class UploadsController {
  constructor(private readonly uploads: UploadsService) {}

  @Post("image")
  @UseGuards(PermissionGuard)
  @RequirePermission("products.update", "content.update")
  @UseInterceptors(FileInterceptor("file", { limits: { fileSize: IMAGE_UPLOAD_MAX_BYTES, files: 1 } }))
  @ApiConsumes("multipart/form-data")
  @ApiOperation({ summary: "Upload a product or banner image (JPEG, PNG or WebP up to 2 MB)" })
  async uploadImage(@Request() request: ExpressRequest, @UploadedFile() file: UploadedImageFile | undefined) {
    if (!file) throw new BadRequestException("فایل تصویر ارسال نشده است");
    const saved = await this.uploads.saveImage(file);
    return {
      url: `${resolvePublicBaseUrl(request)}/uploads/${saved.fileName}`,
      fileName: saved.fileName,
      sizeBytes: saved.sizeBytes,
      mimeType: saved.mimeType,
    };
  }
}

function resolvePublicBaseUrl(request: ExpressRequest): string {
  const configured = environmentSchema.parse(process.env).UPLOAD_PUBLIC_BASE_URL?.replace(/\/+$/, "");
  if (configured && /^https?:\/\//.test(configured)) return configured;
  return `${request.protocol}://${request.get("host")}`;
}
