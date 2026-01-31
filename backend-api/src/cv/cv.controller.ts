import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  Res,
  StreamableFile,
  ParseUUIDPipe,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Response } from 'express';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { CvService } from './cv.service';
import { User } from '../users/entities/user.entity';

@Controller('cvs')
@UseGuards(JwtAuthGuard)
export class CvController {
  constructor(private readonly cvService: CvService) {}

  @Post('upload')
  @UseInterceptors(
    FileInterceptor('file', {
      limits: {
        fileSize: 10 * 1024 * 1024, // 10MB
      },
    }),
  )
  async upload(@CurrentUser() user: User, @UploadedFile() file: Express.Multer.File) {
    return this.cvService.upload(user.id, file);
  }

  @Get()
  async findAll(@CurrentUser() user: User) {
    return this.cvService.findAllByUser(user.id);
  }

  @Get(':id')
  async findOne(@Param('id', ParseUUIDPipe) id: string, @CurrentUser() user: User) {
    return this.cvService.findOne(id, user.id);
  }

  @Delete(':id')
  async remove(@Param('id', ParseUUIDPipe) id: string, @CurrentUser() user: User) {
    await this.cvService.remove(id, user.id);
    return { message: 'CV deleted successfully' };
  }

  @Get(':id/download')
  async download(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: User,
    @Res({ passthrough: true }) res: Response,
  ): Promise<StreamableFile> {
    const cv = await this.cvService.findOne(id, user.id);
    const buffer = await this.cvService.getFileBuffer(id, user.id);

    res.set({
      'Content-Type': cv.mimeType,
      'Content-Disposition': `attachment; filename="${cv.originalFileName}"`,
    });

    return new StreamableFile(buffer);
  }

  @Post(':id/analyze')
  async triggerAnalysis(@Param('id', ParseUUIDPipe) id: string, @CurrentUser() user: User) {
    return this.cvService.triggerAnalysis(id, user.id);
  }

  @Get(':id/analysis')
  async getAnalysis(@Param('id', ParseUUIDPipe) id: string, @CurrentUser() user: User) {
    return this.cvService.getAnalysis(id, user.id);
  }
}
