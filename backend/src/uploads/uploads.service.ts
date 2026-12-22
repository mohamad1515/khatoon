import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { BadRequestException, Injectable } from "@nestjs/common";
import { resolveUploadDir, validateImageUpload, type UploadedImageFile } from "./upload-rules";

@Injectable()
export class UploadsService {
  async saveImage(file: UploadedImageFile) {
    const validation = validateImageUpload({ mimeType: file.mimetype, sizeBytes: file.size, buffer: file.buffer });
    if (!validation.ok) throw new BadRequestException(validation.error);
    const directory = resolveUploadDir();
    await mkdir(directory, { recursive: true });
    const fileName = `${randomUUID()}.${validation.extension}`;
    await writeFile(join(directory, fileName), file.buffer);
    return { fileName, sizeBytes: file.buffer.length, mimeType: validation.mimeType };
  }
}
