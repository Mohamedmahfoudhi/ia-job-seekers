import { Injectable, Logger } from '@nestjs/common';
import * as mammoth from 'mammoth';

@Injectable()
export class DocxParserService {
  private readonly logger = new Logger(DocxParserService.name);

  async parse(buffer: Buffer): Promise<string> {
    try {
      const result = await mammoth.extractRawText({ buffer });

      if (result.messages.length > 0) {
        result.messages.forEach((message) => {
          this.logger.warn(`DOCX parsing warning: ${message.message}`);
        });
      }

      return this.cleanText(result.value);
    } catch (error) {
      this.logger.error('Failed to parse DOCX', error);
      throw new Error(`Failed to parse DOCX: ${error.message}`);
    }
  }

  private cleanText(text: string): string {
    return text
      .replace(/\r\n/g, '\n')
      .replace(/\r/g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .replace(/[ \t]+/g, ' ')
      .trim();
  }
}
