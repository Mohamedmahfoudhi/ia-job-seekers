import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToOne,
  JoinColumn,
} from 'typeorm';
import { Cv } from './cv.entity';

@Entity('cv_analyses')
export class CvAnalysis {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  cvId: string;

  @OneToOne(() => Cv, (cv) => cv.analysis, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'cvId' })
  cv: Cv;

  @Column({ type: 'jsonb', nullable: true })
  skills: {
    technical: string[];
    soft: string[];
    languages: string[];
  };

  @Column({ type: 'jsonb', nullable: true })
  experience: {
    totalYears: number;
    positions: {
      title: string;
      company: string;
      duration: string;
      highlights: string[];
    }[];
  };

  @Column({ type: 'jsonb', nullable: true })
  education: {
    degree: string;
    institution: string;
    year: string;
    field: string;
  }[];

  @Column({ type: 'int', nullable: true })
  atsScore: number;

  @Column({ type: 'jsonb', nullable: true })
  atsIssues: {
    category: string;
    issue: string;
    suggestion: string;
  }[];

  @Column({ type: 'jsonb', nullable: true })
  suggestions: {
    category: string;
    suggestion: string;
    priority: 'high' | 'medium' | 'low';
  }[];

  @Column({ type: 'text', nullable: true })
  summary: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
