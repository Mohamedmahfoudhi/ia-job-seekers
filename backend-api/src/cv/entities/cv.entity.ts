import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  OneToOne,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { CvAnalysis } from './cv-analysis.entity';

export enum CvStatus {
  PENDING = 'pending',
  PARSED = 'parsed',
  ANALYZING = 'analyzing',
  ANALYZED = 'analyzed',
  ERROR = 'error',
}

@Entity('cvs')
export class Cv {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  userId: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column()
  originalFileName: string;

  @Column()
  storedFileName: string;

  @Column()
  filePath: string;

  @Column()
  mimeType: string;

  @Column()
  fileSize: number;

  @Column({ type: 'text', nullable: true })
  parsedContent: string;

  @Column({
    type: 'enum',
    enum: CvStatus,
    default: CvStatus.PENDING,
  })
  status: CvStatus;

  @Column({ nullable: true })
  errorMessage: string;

  @OneToOne(() => CvAnalysis, (analysis) => analysis.cv, { nullable: true })
  analysis: CvAnalysis;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
