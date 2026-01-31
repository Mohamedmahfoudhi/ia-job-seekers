'use client';

import { CvAnalysis } from '@/types/cv';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface CvAnalysisDisplayProps {
  analysis: CvAnalysis;
}

function ScoreCircle({ score }: { score: number }) {
  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-500';
    if (score >= 60) return 'text-yellow-500';
    return 'text-red-500';
  };

  return (
    <div className="flex flex-col items-center">
      <div
        className={cn(
          'text-5xl font-bold',
          getScoreColor(score)
        )}
      >
        {score}%
      </div>
      <p className="text-sm text-muted-foreground mt-1">ATS Score</p>
    </div>
  );
}

function SkillBadge({ skill, variant = 'default' }: { skill: string; variant?: 'default' | 'soft' | 'language' }) {
  const variantStyles = {
    default: 'bg-blue-100 text-blue-800',
    soft: 'bg-purple-100 text-purple-800',
    language: 'bg-green-100 text-green-800',
  };

  return (
    <span className={cn('px-2 py-1 text-xs font-medium rounded-full', variantStyles[variant])}>
      {skill}
    </span>
  );
}

function PriorityBadge({ priority }: { priority: 'high' | 'medium' | 'low' }) {
  const styles = {
    high: 'bg-red-100 text-red-800',
    medium: 'bg-yellow-100 text-yellow-800',
    low: 'bg-blue-100 text-blue-800',
  };

  return (
    <span className={cn('px-2 py-0.5 text-xs font-medium rounded', styles[priority])}>
      {priority}
    </span>
  );
}

export function CvAnalysisDisplay({ analysis }: CvAnalysisDisplayProps) {
  return (
    <div className="space-y-6">
      {/* Score and Summary */}
      <Card>
        <CardHeader>
          <CardTitle>Analysis Overview</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col md:flex-row gap-6">
          <ScoreCircle score={analysis.atsScore} />
          <div className="flex-1">
            <h4 className="font-medium mb-2">Summary</h4>
            <p className="text-sm text-muted-foreground">{analysis.summary}</p>
          </div>
        </CardContent>
      </Card>

      {/* Skills */}
      <Card>
        <CardHeader>
          <CardTitle>Skills Identified</CardTitle>
          <CardDescription>Skills extracted from your CV</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {analysis.skills.technical.length > 0 && (
            <div>
              <h4 className="text-sm font-medium mb-2">Technical Skills</h4>
              <div className="flex flex-wrap gap-2">
                {analysis.skills.technical.map((skill, index) => (
                  <SkillBadge key={index} skill={skill} variant="default" />
                ))}
              </div>
            </div>
          )}

          {analysis.skills.soft.length > 0 && (
            <div>
              <h4 className="text-sm font-medium mb-2">Soft Skills</h4>
              <div className="flex flex-wrap gap-2">
                {analysis.skills.soft.map((skill, index) => (
                  <SkillBadge key={index} skill={skill} variant="soft" />
                ))}
              </div>
            </div>
          )}

          {analysis.skills.languages.length > 0 && (
            <div>
              <h4 className="text-sm font-medium mb-2">Languages</h4>
              <div className="flex flex-wrap gap-2">
                {analysis.skills.languages.map((skill, index) => (
                  <SkillBadge key={index} skill={skill} variant="language" />
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Experience */}
      {analysis.experience && analysis.experience.positions.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Experience</CardTitle>
            <CardDescription>
              {analysis.experience.totalYears} years of experience
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {analysis.experience.positions.map((position, index) => (
                <div key={index} className="border-l-2 border-primary pl-4">
                  <h4 className="font-medium">{position.title}</h4>
                  <p className="text-sm text-muted-foreground">
                    {position.company} - {position.duration}
                  </p>
                  {position.highlights.length > 0 && (
                    <ul className="mt-2 text-sm space-y-1">
                      {position.highlights.map((highlight, hIndex) => (
                        <li key={hIndex} className="text-muted-foreground">
                          - {highlight}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Education */}
      {analysis.education && analysis.education.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Education</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {analysis.education.map((edu, index) => (
                <div key={index}>
                  <h4 className="font-medium">{edu.degree}</h4>
                  <p className="text-sm text-muted-foreground">
                    {edu.institution} - {edu.year}
                  </p>
                  {edu.field && (
                    <p className="text-sm text-muted-foreground">Field: {edu.field}</p>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* ATS Issues */}
      {analysis.atsIssues && analysis.atsIssues.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>ATS Issues</CardTitle>
            <CardDescription>Issues that may affect ATS scanning</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {analysis.atsIssues.map((issue, index) => (
                <div key={index} className="p-3 bg-red-50 rounded-lg">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-medium text-red-600 uppercase">
                      {issue.category}
                    </span>
                  </div>
                  <p className="text-sm font-medium">{issue.issue}</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    Suggestion: {issue.suggestion}
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Suggestions */}
      {analysis.suggestions && analysis.suggestions.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Improvement Suggestions</CardTitle>
            <CardDescription>Recommendations to improve your CV</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {analysis.suggestions.map((suggestion, index) => (
                <div key={index} className="flex items-start gap-3 p-3 bg-muted/50 rounded-lg">
                  <PriorityBadge priority={suggestion.priority} />
                  <div>
                    <span className="text-xs font-medium text-muted-foreground uppercase">
                      {suggestion.category}
                    </span>
                    <p className="text-sm mt-1">{suggestion.suggestion}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
