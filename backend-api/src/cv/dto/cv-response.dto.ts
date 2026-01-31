import { CvStatus } from '../entities/cv.entity';

export class CvResponseDto {
  id: string;
  originalFileName: string;
  mimeType: string;
  fileSize: number;
  status: CvStatus;
  parsedContent?: string;
  errorMessage?: string;
  createdAt: Date;
  updatedAt: Date;
  analysis?: CvAnalysisResponseDto;
}

export class CvAnalysisResponseDto {
  id: string;
  skills: {
    technical: string[];
    soft: string[];
    languages: string[];
  };
  experience: {
    totalYears: number;
    positions: {
      title: string;
      company: string;
      duration: string;
      highlights: string[];
    }[];
  };
  education: {
    degree: string;
    institution: string;
    year: string;
    field: string;
  }[];
  atsScore: number;
  atsIssues: {
    category: string;
    issue: string;
    suggestion: string;
  }[];
  suggestions: {
    category: string;
    suggestion: string;
    priority: 'high' | 'medium' | 'low';
  }[];
  summary: string;
  createdAt: Date;
  updatedAt: Date;
}
