import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MulterModule } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { CvController } from './cv.controller';
import { CvService } from './cv.service';
import { Cv } from './entities/cv.entity';
import { CvAnalysis } from './entities/cv-analysis.entity';
import { FileStorageService } from './services/file-storage.service';
import { PdfParserService } from './services/pdf-parser.service';
import { DocxParserService } from './services/docx-parser.service';
import { QueueModule } from '../queue/queue.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Cv, CvAnalysis]),
    MulterModule.register({
      storage: memoryStorage(),
    }),
    forwardRef(() => QueueModule),
  ],
  controllers: [CvController],
  providers: [CvService, FileStorageService, PdfParserService, DocxParserService],
  exports: [CvService],
})
export class CvModule {}
