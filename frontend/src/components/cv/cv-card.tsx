'use client';

import { Cv, CvStatus } from '@/types/cv';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import Link from 'next/link';

interface CvCardProps {
  cv: Cv;
  onDelete?: (id: string) => void;
  onAnalyze?: (id: string) => void;
}

const statusConfig: Record<CvStatus, { label: string; color: string }> = {
  [CvStatus.PENDING]: { label: 'Processing', color: 'bg-yellow-500' },
  [CvStatus.PARSED]: { label: 'Ready', color: 'bg-blue-500' },
  [CvStatus.ANALYZING]: { label: 'Analyzing', color: 'bg-purple-500' },
  [CvStatus.ANALYZED]: { label: 'Analyzed', color: 'bg-green-500' },
  [CvStatus.ERROR]: { label: 'Error', color: 'bg-red-500' },
};

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function CvCard({ cv, onDelete, onAnalyze }: CvCardProps) {
  const status = statusConfig[cv.status];
  const canAnalyze = cv.status === CvStatus.PARSED;
  const hasAnalysis = cv.status === CvStatus.ANALYZED;

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <CardTitle className="text-lg truncate pr-4" title={cv.originalFileName}>
            {cv.originalFileName}
          </CardTitle>
          <span
            className={cn(
              'px-2 py-1 text-xs font-medium text-white rounded-full whitespace-nowrap',
              status.color
            )}
          >
            {status.label}
          </span>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <span>{formatFileSize(cv.fileSize)}</span>
          <span>{formatDate(cv.createdAt)}</span>
        </div>

        {cv.status === CvStatus.ERROR && cv.errorMessage && (
          <p className="text-sm text-destructive">{cv.errorMessage}</p>
        )}

        {hasAnalysis && cv.analysis && (
          <div className="flex items-center gap-2">
            <span className="text-2xl font-bold text-green-600">
              {cv.analysis.atsScore}%
            </span>
            <span className="text-sm text-muted-foreground">ATS Score</span>
          </div>
        )}

        <div className="flex gap-2">
          <Link href={`/dashboard/cvs/${cv.id}`} className="flex-1">
            <Button variant="outline" className="w-full">
              View Details
            </Button>
          </Link>

          {canAnalyze && onAnalyze && (
            <Button onClick={() => onAnalyze(cv.id)} className="flex-1">
              Analyze
            </Button>
          )}

          {onDelete && (
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onDelete(cv.id)}
              className="text-destructive hover:text-destructive"
            >
              X
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
