import { Injectable, Logger, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as amqplib from 'amqplib';
import { AiTask, TaskType, TaskStatus } from './entities/ai-task.entity';
import { NotificationGateway } from './notification.gateway';

export interface QueueMessage {
  taskId: string;
  type: TaskType;
  payload: Record<string, unknown>;
}

const QUEUE_NAME = 'ai_tasks';

// Use generic types to avoid amqplib type conflicts
interface AmqpConnection {
  createChannel(): Promise<AmqpChannel>;
  close(): Promise<void>;
}

interface AmqpChannel {
  assertQueue(queue: string, options?: { durable?: boolean }): Promise<unknown>;
  sendToQueue(queue: string, content: Buffer, options?: { persistent?: boolean }): boolean;
  close(): Promise<void>;
}

@Injectable()
export class QueueService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(QueueService.name);
  private connection: AmqpConnection | null = null;
  private channel: AmqpChannel | null = null;

  constructor(
    private configService: ConfigService,
    @InjectRepository(AiTask)
    private aiTaskRepository: Repository<AiTask>,
    private notificationGateway: NotificationGateway,
  ) {}

  async onModuleInit() {
    await this.connect();
  }

  async onModuleDestroy() {
    await this.disconnect();
  }

  private async connect(): Promise<void> {
    try {
      const rabbitMqUrl = this.configService.get<string>('RABBITMQ_URL');
      if (!rabbitMqUrl) {
        this.logger.warn('RABBITMQ_URL not configured, queue service disabled');
        return;
      }

      this.connection = (await amqplib.connect(rabbitMqUrl)) as unknown as AmqpConnection;
      this.channel = await this.connection.createChannel();

      // Ensure queue exists
      await this.channel.assertQueue(QUEUE_NAME, {
        durable: true,
      });

      this.logger.log('Connected to RabbitMQ');
    } catch (error) {
      this.logger.error('Failed to connect to RabbitMQ', error);
    }
  }

  private async disconnect(): Promise<void> {
    try {
      if (this.channel) {
        await this.channel.close();
      }
      if (this.connection) {
        await this.connection.close();
      }
      this.logger.log('Disconnected from RabbitMQ');
    } catch (error) {
      this.logger.error('Error disconnecting from RabbitMQ', error);
    }
  }

  async createTask(
    userId: string,
    type: TaskType,
    payload: Record<string, unknown>,
    relatedEntityId?: string,
    relatedEntityType?: string,
  ): Promise<AiTask> {
    // Create task record
    const task = this.aiTaskRepository.create({
      userId,
      type,
      status: TaskStatus.PENDING,
      payload,
      relatedEntityId,
      relatedEntityType,
    });

    const savedTask = await this.aiTaskRepository.save(task);

    // Send to queue
    await this.sendToQueue({
      taskId: savedTask.id,
      type,
      payload,
    });

    // Notify user via WebSocket
    this.notificationGateway.notifyUser(userId, 'task:created', {
      taskId: savedTask.id,
      type,
      status: TaskStatus.PENDING,
    });

    return savedTask;
  }

  private async sendToQueue(message: QueueMessage): Promise<boolean> {
    if (!this.channel) {
      this.logger.warn('Queue channel not available, message not sent');
      return false;
    }

    try {
      const sent = this.channel.sendToQueue(QUEUE_NAME, Buffer.from(JSON.stringify(message)), {
        persistent: true,
      });

      if (sent) {
        this.logger.log(`Message sent to queue: ${message.taskId}`);
      }

      return sent;
    } catch (error) {
      this.logger.error('Failed to send message to queue', error);
      return false;
    }
  }

  async updateTaskStatus(
    taskId: string,
    status: TaskStatus,
    result?: Record<string, unknown>,
    errorMessage?: string,
  ): Promise<AiTask> {
    const task = await this.aiTaskRepository.findOne({
      where: { id: taskId },
    });

    if (!task) {
      throw new Error(`Task ${taskId} not found`);
    }

    task.status = status;

    if (status === TaskStatus.PROCESSING) {
      task.startedAt = new Date();
    }

    if (status === TaskStatus.COMPLETED || status === TaskStatus.FAILED) {
      task.completedAt = new Date();
    }

    if (result) {
      task.result = result;
    }

    if (errorMessage) {
      task.errorMessage = errorMessage;
    }

    const updatedTask = await this.aiTaskRepository.save(task);

    // Notify user via WebSocket
    this.notificationGateway.notifyUser(task.userId, 'task:updated', {
      taskId: task.id,
      type: task.type,
      status: task.status,
      result: task.result,
      errorMessage: task.errorMessage,
    });

    return updatedTask;
  }

  async getTasksByUser(userId: string): Promise<AiTask[]> {
    return this.aiTaskRepository.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });
  }

  async getTask(taskId: string, userId: string): Promise<AiTask | null> {
    return this.aiTaskRepository.findOne({
      where: { id: taskId, userId },
    });
  }

  async getPendingTasks(): Promise<AiTask[]> {
    return this.aiTaskRepository.find({
      where: { status: TaskStatus.PENDING },
      order: { createdAt: 'ASC' },
    });
  }
}
