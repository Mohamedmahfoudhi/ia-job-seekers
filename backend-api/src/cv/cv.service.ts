import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Logger,
  Inject,
  forwardRef,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Cv, CvStatus } from './entities/cv.entity';
import { CvAnalysis } from './entities/cv-analysis.entity';
import { FileStorageService } from './services/file-storage.service';
import { PdfParserService } from './services/pdf-parser.service';
import { DocxParserService } from './services/docx-parser.service';
import { QueueService } from '../queue/queue.service';
import { TaskType } from '../queue/entities/ai-task.entity';

const ALLOWED_MIME_TYPES = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

@Injectable()
export class CvService {
  private readonly logger = new Logger(CvService.name);

  constructor(
    @InjectRepository(Cv)
    private cvRepository: Repository<Cv>,
    @InjectRepository(CvAnalysis)
    private cvAnalysisRepository: Repository<CvAnalysis>,
    private fileStorageService: FileStorageService,
    private pdfParserService: PdfParserService,
    private docxParserService: DocxParserService,
    @Inject(forwardRef(() => QueueService))
    private queueService: QueueService,
  ) {}

  async upload(userId: string, file: Express.Multer.File): Promise<Cv> {
    // Validate file
    if (!file) {
      throw new BadRequestException('No file provided');
    }

    if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
      throw new BadRequestException('Invalid file type. Only PDF and DOCX files are allowed.');
    }

    if (file.size > MAX_FILE_SIZE) {
      throw new BadRequestException('File size exceeds 10MB limit');
    }

    // Generate stored filename and save file
    const storedFileName = this.fileStorageService.generateStoredFileName(file.originalname);
    const filePath = await this.fileStorageService.saveFile(file, storedFileName);

    // Create CV record
    const cv = this.cvRepository.create({
      userId,
      originalFileName: file.originalname,
      storedFileName,
      filePath,
      mimeType: file.mimetype,
      fileSize: file.size,
      status: CvStatus.PENDING,
    });

    const savedCv = await this.cvRepository.save(cv);

    // Parse the file content asynchronously
    this.parseFileContent(savedCv.id, file.buffer, file.mimetype);

    return savedCv;
  }

  private async parseFileContent(cvId: string, buffer: Buffer, mimeType: string): Promise<void> {
    try {
      let parsedContent: string;

      if (mimeType === 'application/pdf') {
        parsedContent = await this.pdfParserService.parse(buffer);
      } else {
        parsedContent = await this.docxParserService.parse(buffer);
      }

      await this.cvRepository.update(cvId, {
        parsedContent,
        status: CvStatus.PARSED,
      });

      this.logger.log(`Successfully parsed CV ${cvId}`);
    } catch (error) {
      this.logger.error(`Failed to parse CV ${cvId}`, error);
      await this.cvRepository.update(cvId, {
        status: CvStatus.ERROR,
        errorMessage: error.message,
      });
    }
  }

  async findAllByUser(userId: string): Promise<Cv[]> {
    return this.cvRepository.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string, userId: string): Promise<Cv> {
    const cv = await this.cvRepository.findOne({
      where: { id, userId },
      relations: ['analysis'],
    });

    if (!cv) {
      throw new NotFoundException('CV not found');
    }

    return cv;
  }

  async findOneById(id: string): Promise<Cv> {
    const cv = await this.cvRepository.findOne({
      where: { id },
      relations: ['analysis'],
    });

    if (!cv) {
      throw new NotFoundException('CV not found');
    }

    return cv;
  }

  async remove(id: string, userId: string): Promise<void> {
    const cv = await this.findOne(id, userId);

    // Delete the file from storage
    await this.fileStorageService.deleteFile(cv.storedFileName);

    // Delete the CV record (analysis will be deleted via cascade)
    await this.cvRepository.remove(cv);
  }

  async getFileBuffer(id: string, userId: string): Promise<Buffer> {
    const cv = await this.findOne(id, userId);
    return this.fileStorageService.readFile(cv.storedFileName);
  }

  async triggerAnalysis(id: string, userId: string): Promise<{ cv: Cv; taskId: string }> {
    const cv = await this.findOne(id, userId);

    if (cv.status !== CvStatus.PARSED) {
      throw new BadRequestException('CV must be parsed before analysis can be triggered');
    }

    // Update status to analyzing
    cv.status = CvStatus.ANALYZING;
    await this.cvRepository.save(cv);

    // Create AI task and send to queue
    const task = await this.queueService.createTask(
      userId,
      TaskType.CV_ANALYSIS,
      {
        cvId: cv.id,
        parsedContent: cv.parsedContent,
        originalFileName: cv.originalFileName,
      },
      cv.id,
      'cv',
    );

    this.logger.log(`Created CV analysis task ${task.id} for CV ${cv.id}`);

    return { cv, taskId: task.id };
  }

  async saveAnalysis(cvId: string, analysisData: Partial<CvAnalysis>): Promise<CvAnalysis> {
    const cv = await this.findOneById(cvId);

    // Check if analysis already exists
    let analysis = await this.cvAnalysisRepository.findOne({
      where: { cvId },
    });

    if (analysis) {
      // Update existing analysis
      Object.assign(analysis, analysisData);
    } else {
      // Create new analysis
      analysis = this.cvAnalysisRepository.create({
        cvId,
        ...analysisData,
      });
    }

    const savedAnalysis = await this.cvAnalysisRepository.save(analysis);

    // Update CV status
    cv.status = CvStatus.ANALYZED;
    await this.cvRepository.save(cv);

    return savedAnalysis;
  }

  async getAnalysis(id: string, userId: string): Promise<CvAnalysis> {
    const cv = await this.findOne(id, userId);

    if (!cv.analysis) {
      throw new NotFoundException('CV analysis not found');
    }

    return cv.analysis;
  }
}
