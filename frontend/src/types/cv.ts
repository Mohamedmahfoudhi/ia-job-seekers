export interface Cv {
  id: string;
  originalFileName: string;
  mimeType: string;
  fileSize: number;
  status: CvStatus;
  parsedContent?: string;
  errorMessage?: string;
  createdAt: string;
  updatedAt: string;
  analysis?: CvAnalysis;
}

export enum CvStatus {
  PENDING = 'pending',
  PARSED = 'parsed',
  ANALYZING = 'analyzing',
  ANALYZED = 'analyzed',
  ERROR = 'error',
}

export interface CvAnalysis {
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
  createdAt: string;
  updatedAt: string;
}

export interface AiTask {
  id: string;
  type: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  payload?: Record<string, unknown>;
  result?: Record<string, unknown>;
  errorMessage?: string;
  relatedEntityId?: string;
  relatedEntityType?: string;
  startedAt?: string;
  completedAt?: string;
  createdAt: string;
  updatedAt: string;
}
