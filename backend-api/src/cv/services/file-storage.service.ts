import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as fs from 'fs';
import * as path from 'path';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class FileStorageService {
  private readonly uploadPath: string;

  constructor(private configService: ConfigService) {
    this.uploadPath = this.configService.get<string>('UPLOAD_PATH') || './uploads/cvs';
    this.ensureUploadDirectoryExists();
  }

  private ensureUploadDirectoryExists(): void {
    if (!fs.existsSync(this.uploadPath)) {
      fs.mkdirSync(this.uploadPath, { recursive: true });
    }
  }

  generateStoredFileName(originalFileName: string): string {
    const ext = path.extname(originalFileName);
    return `${uuidv4()}${ext}`;
  }

  getFilePath(storedFileName: string): string {
    return path.join(this.uploadPath, storedFileName);
  }

  async saveFile(file: Express.Multer.File, storedFileName: string): Promise<string> {
    const filePath = this.getFilePath(storedFileName);
    await fs.promises.writeFile(filePath, file.buffer);
    return filePath;
  }

  async deleteFile(storedFileName: string): Promise<void> {
    const filePath = this.getFilePath(storedFileName);
    if (fs.existsSync(filePath)) {
      await fs.promises.unlink(filePath);
    }
  }

  async readFile(storedFileName: string): Promise<Buffer> {
    const filePath = this.getFilePath(storedFileName);
    return fs.promises.readFile(filePath);
  }

  fileExists(storedFileName: string): boolean {
    const filePath = this.getFilePath(storedFileName);
    return fs.existsSync(filePath);
  }
}
