import {
  Controller,
  Get,
  Param,
  UseGuards,
  ParseUUIDPipe,
  NotFoundException,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { User } from '../users/entities/user.entity';
import { QueueService } from './queue.service';

@Controller('tasks')
@UseGuards(JwtAuthGuard)
export class QueueController {
  constructor(private readonly queueService: QueueService) {}

  @Get()
  async findAll(@CurrentUser() user: User) {
    return this.queueService.getTasksByUser(user.id);
  }

  @Get(':id')
  async findOne(@Param('id', ParseUUIDPipe) id: string, @CurrentUser() user: User) {
    const task = await this.queueService.getTask(id, user.id);
    if (!task) {
      throw new NotFoundException('Task not found');
    }
    return task;
  }
}
