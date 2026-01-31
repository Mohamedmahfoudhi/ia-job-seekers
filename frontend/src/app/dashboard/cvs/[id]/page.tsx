'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CvAnalysisDisplay } from '@/components/cv/cv-analysis-display';
import { Cv, CvStatus } from '@/types/cv';
import apiClient from '@/lib/api-client';
import { cn } from '@/lib/utils';
import Link from 'next/link';

const statusConfig: Record<CvStatus, { label: string; color: string; bgColor: string }> = {
  [CvStatus.PENDING]: { label: 'Processing', color: 'text-yellow-600', bgColor: 'bg-yellow-100' },
  [CvStatus.PARSED]: { label: 'Ready for Analysis', color: 'text-blue-600', bgColor: 'bg-blue-100' },
  [CvStatus.ANALYZING]: { label: 'AI Analyzing...', color: 'text-purple-600', bgColor: 'bg-purple-100' },
  [CvStatus.ANALYZED]: { label: 'Analysis Complete', color: 'text-green-600', bgColor: 'bg-green-100' },
  [CvStatus.ERROR]: { label: 'Error', color: 'text-red-600', bgColor: 'bg-red-100' },
};

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function CvDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [cv, setCv] = useState<Cv | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);

  const fetchCv = useCallback(async () => {
    try {
      const response = await apiClient.get<Cv>(`/api/cvs/${id}`);
      setCv(response.data);
      setError(null);
    } catch {
      setError('Failed to load CV');
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchCv();
  }, [fetchCv]);

  // Poll for status updates when analyzing
  useEffect(() => {
    if (cv?.status === CvStatus.ANALYZING || cv?.status === CvStatus.PENDING) {
      const interval = setInterval(fetchCv, 3000);
      return () => clearInterval(interval);
    }
  }, [cv?.status, fetchCv]);

  const handleAnalyze = async () => {
    if (!cv) return;
    setIsAnalyzing(true);

    try {
      const response = await apiClient.post<{ cv: Cv; taskId: string }>(`/api/cvs/${id}/analyze`);
      setCv(response.data.cv);
    } catch {
      alert('Failed to start analysis');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleDownload = async () => {
    if (!cv) return;
    setIsDownloading(true);

    try {
      const response = await apiClient.get(`/api/cvs/${id}/download`, {
        responseType: 'blob',
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', cv.originalFileName);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch {
      alert('Failed to download CV');
    } finally {
      setIsDownloading(false);
    }
  };

  const handleDelete = async () => {
    if (!cv || !confirm('Are you sure you want to delete this CV?')) return;

    try {
      await apiClient.delete(`/api/cvs/${id}`);
      router.push('/dashboard/cvs');
    } catch {
      alert('Failed to delete CV');
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    );
  }

  if (error || !cv) {
    return (
      <div className="space-y-4">
        <p className="text-destructive">{error || 'CV not found'}</p>
        <Link href="/dashboard/cvs">
          <Button variant="outline">Back to CVs</Button>
        </Link>
      </div>
    );
  }

  const status = statusConfig[cv.status];
  const canAnalyze = cv.status === CvStatus.PARSED;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <Link
            href="/dashboard/cvs"
            className="text-sm text-muted-foreground hover:text-foreground mb-2 inline-block"
          >
            Back to CVs
          </Link>
          <h1 className="text-3xl font-bold truncate" title={cv.originalFileName}>
            {cv.originalFileName}
          </h1>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleDownload} disabled={isDownloading}>
            {isDownloading ? 'Downloading...' : 'Download'}
          </Button>
          <Button
            variant="destructive"
            onClick={handleDelete}
          >
            Delete
          </Button>
        </div>
      </div>

      {/* CV Info Card */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>CV Details</CardTitle>
            <span className={cn('px-3 py-1 text-sm font-medium rounded-full', status.bgColor, status.color)}>
              {status.label}
            </span>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <p className="text-muted-foreground">File Size</p>
              <p className="font-medium">{formatFileSize(cv.fileSize)}</p>
            </div>
            <div>
              <p className="text-muted-foreground">File Type</p>
              <p className="font-medium">
                {cv.mimeType === 'application/pdf' ? 'PDF' : 'DOCX'}
              </p>
            </div>
            <div>
              <p className="text-muted-foreground">Uploaded</p>
              <p className="font-medium">{formatDate(cv.createdAt)}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Last Updated</p>
              <p className="font-medium">{formatDate(cv.updatedAt)}</p>
            </div>
          </div>

          {cv.status === CvStatus.ERROR && cv.errorMessage && (
            <div className="p-4 bg-red-50 rounded-lg">
              <p className="text-sm text-red-600">{cv.errorMessage}</p>
            </div>
          )}

          {canAnalyze && (
            <div className="pt-4 border-t">
              <Button onClick={handleAnalyze} disabled={isAnalyzing} className="w-full md:w-auto">
                {isAnalyzing ? 'Starting Analysis...' : 'Analyze CV with AI'}
              </Button>
              <p className="text-sm text-muted-foreground mt-2">
                Our AI will analyze your CV for ATS compatibility, skills extraction, and improvement suggestions.
              </p>
            </div>
          )}

          {cv.status === CvStatus.ANALYZING && (
            <div className="pt-4 border-t">
              <div className="flex items-center gap-2">
                <div className="animate-spin h-4 w-4 border-2 border-primary border-t-transparent rounded-full" />
                <p className="text-sm">AI is analyzing your CV. This may take a moment...</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Parsed Content Preview */}
      {cv.parsedContent && (
        <Card>
          <CardHeader>
            <CardTitle>Extracted Content</CardTitle>
            <CardDescription>Text content extracted from your CV</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="max-h-96 overflow-y-auto p-4 bg-muted/50 rounded-lg">
              <pre className="text-sm whitespace-pre-wrap font-mono">
                {cv.parsedContent}
              </pre>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Analysis Results */}
      {cv.status === CvStatus.ANALYZED && cv.analysis && (
        <div>
          <h2 className="text-2xl font-bold mb-4">Analysis Results</h2>
          <CvAnalysisDisplay analysis={cv.analysis} />
        </div>
      )}
    </div>
  );
}
