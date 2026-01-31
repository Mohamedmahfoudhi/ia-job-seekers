import { IsOptional, IsString } from 'class-validator';

export class CreateCvDto {
  @IsOptional()
  @IsString()
  name?: string;
}
