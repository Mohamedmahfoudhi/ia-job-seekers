'use client';

import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CvUpload } from '@/components/cv/cv-upload';
import { CvCard } from '@/components/cv/cv-card';
import { Cv } from '@/types/cv';
import apiClient from '@/lib/api-client';

export default function CvsPage() {
  const [cvs, setCvs] = useState<Cv[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCvs = useCallback(async () => {
    try {
      const response = await apiClient.get<Cv[]>('/api/cvs');
      setCvs(response.data);
      setError(null);
    } catch {
      setError('Failed to load CVs');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCvs();
  }, [fetchCvs]);

  const handleUploadSuccess = (newCv: Cv) => {
    setCvs((prev) => [newCv, ...prev]);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this CV?')) return;

    try {
      await apiClient.delete(`/api/cvs/${id}`);
      setCvs((prev) => prev.filter((cv) => cv.id !== id));
    } catch {
      alert('Failed to delete CV');
    }
  };

  const handleAnalyze = async (id: string) => {
    try {
      const response = await apiClient.post<{ cv: Cv; taskId: string }>(`/api/cvs/${id}/analyze`);
      setCvs((prev) =>
        prev.map((cv) => (cv.id === id ? response.data.cv : cv))
      );
    } catch {
      alert('Failed to start analysis');
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">My CVs</h1>
        <p className="text-muted-foreground mt-2">
          Upload and manage your CVs. Let AI analyze them for improvements.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Upload CV</CardTitle>
          <CardDescription>
            Upload your CV to get AI-powered feedback and ATS score
          </CardDescription>
        </CardHeader>
        <CardContent>
          <CvUpload onUploadSuccess={handleUploadSuccess} />
        </CardContent>
      </Card>

      <div>
        <h2 className="text-xl font-semibold mb-4">Your CVs</h2>

        {isLoading && (
          <p className="text-muted-foreground">Loading...</p>
        )}

        {error && (
          <p className="text-destructive">{error}</p>
        )}

        {!isLoading && !error && cvs.length === 0 && (
          <Card>
            <CardContent className="py-8 text-center">
              <p className="text-muted-foreground">
                No CVs uploaded yet. Upload your first CV to get started!
              </p>
            </CardContent>
          </Card>
        )}

        {!isLoading && cvs.length > 0 && (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {cvs.map((cv) => (
              <CvCard
                key={cv.id}
                cv={cv}
                onDelete={handleDelete}
                onAnalyze={handleAnalyze}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
