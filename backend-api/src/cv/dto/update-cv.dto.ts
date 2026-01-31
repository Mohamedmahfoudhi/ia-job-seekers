import { IsOptional, IsString, IsEnum } from 'class-validator';
import { CvStatus } from '../entities/cv.entity';

export class UpdateCvDto {
  @IsOptional()
  @IsString()
  originalFileName?: string;

  @IsOptional()
  @IsEnum(CvStatus)
  status?: CvStatus;
}
