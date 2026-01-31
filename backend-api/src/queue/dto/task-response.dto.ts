import { TaskType, TaskStatus } from '../entities/ai-task.entity';

export class TaskResponseDto {
  id: string;
  type: TaskType;
  status: TaskStatus;
  payload?: Record<string, unknown>;
  result?: Record<string, unknown>;
  errorMessage?: string;
  relatedEntityId?: string;
  relatedEntityType?: string;
  startedAt?: Date;
  completedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}
