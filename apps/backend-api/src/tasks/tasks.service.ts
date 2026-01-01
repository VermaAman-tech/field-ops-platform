import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Task, TaskDocument, TaskStatus, TaskPriority } from '../database/schemas/task.schema';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { TaskQueryDto } from './dto/task-query.dto';
import { TaskResponseDto } from './dto/task-response.dto';

@Injectable()
export class TasksService {
  constructor(@InjectModel(Task.name) private taskModel: Model<TaskDocument>) {}

  async create(createTaskDto: CreateTaskDto, tenantId: string, userId: string): Promise<TaskResponseDto> {
    const task = new this.taskModel({
      ...createTaskDto,
      tenantId,
      createdBy: new Types.ObjectId(userId),
      status: createTaskDto.status || TaskStatus.TODO,
      priority: createTaskDto.priority || TaskPriority.MEDIUM,
      assigneeId: createTaskDto.assigneeId ? new Types.ObjectId(createTaskDto.assigneeId) : undefined,
      dueDate: createTaskDto.dueDate ? new Date(createTaskDto.dueDate) : undefined,
      attachments: [],
      checklist: [],
      metadata: createTaskDto.metadata || {},
    });

    const savedTask = await task.save();
    return this.toResponseDto(savedTask);
  }

  async findAll(query: TaskQueryDto, tenantId: string): Promise<{
    tasks: TaskResponseDto[];
    total: number;
    page: number;
    limit: number;
  }> {
    const filter: any = { tenantId };

    // Filter by status
    if (query.status && query.status.length > 0) {
      filter.status = { $in: query.status };
    }

    // Filter by priority
    if (query.priority) {
      filter.priority = query.priority;
    }

    // Filter by assignee
    if (query.assigneeId) {
      filter.assigneeId = new Types.ObjectId(query.assigneeId);
    }

    // Search in title and description
    if (query.search) {
      filter.$or = [
        { title: { $regex: query.search, $options: 'i' } },
        { description: { $regex: query.search, $options: 'i' } },
      ];
    }

    const page = query.page || 1;
    const limit = query.limit || 10;
    const skip = (page - 1) * limit;

    const [tasks, total] = await Promise.all([
      this.taskModel.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      this.taskModel.countDocuments(filter),
    ]);

    return {
      tasks: tasks.map((task) => this.toResponseDto(task)),
      total,
      page,
      limit,
    };
  }

  async findOne(id: string, tenantId: string): Promise<TaskResponseDto> {
    const task = await this.taskModel.findOne({ _id: id, tenantId });
    if (!task) {
      throw new NotFoundException(`Task with ID ${id} not found`);
    }
    return this.toResponseDto(task);
  }

  async update(
    id: string,
    updateTaskDto: UpdateTaskDto,
    tenantId: string,
  ): Promise<TaskResponseDto> {
    const task = await this.taskModel.findOne({ _id: id, tenantId });
    if (!task) {
      throw new NotFoundException(`Task with ID ${id} not found`);
    }

    // Update fields
    if (updateTaskDto.title !== undefined) {
      task.title = updateTaskDto.title;
    }
    if (updateTaskDto.description !== undefined) {
      task.description = updateTaskDto.description;
    }
    if (updateTaskDto.status !== undefined) {
      // Validate status transition
      this.validateStatusTransition(task.status, updateTaskDto.status);
      task.status = updateTaskDto.status;
    }
    if (updateTaskDto.priority !== undefined) {
      task.priority = updateTaskDto.priority;
    }
    if (updateTaskDto.assigneeId !== undefined) {
      task.assigneeId = updateTaskDto.assigneeId
        ? new Types.ObjectId(updateTaskDto.assigneeId)
        : undefined;
    }
    if (updateTaskDto.dueDate !== undefined) {
      task.dueDate = updateTaskDto.dueDate ? new Date(updateTaskDto.dueDate) : undefined;
    }
    if (updateTaskDto.location !== undefined) {
      task.location = updateTaskDto.location;
    }
    if (updateTaskDto.metadata !== undefined) {
      task.metadata = { ...task.metadata, ...updateTaskDto.metadata };
    }

    const updatedTask = await task.save();
    return this.toResponseDto(updatedTask);
  }

  async remove(id: string, tenantId: string): Promise<void> {
    const task = await this.taskModel.findOne({ _id: id, tenantId });
    if (!task) {
      throw new NotFoundException(`Task with ID ${id} not found`);
    }
    await this.taskModel.deleteOne({ _id: id, tenantId });
  }

  async assignTask(id: string, assigneeId: string, tenantId: string): Promise<TaskResponseDto> {
    const task = await this.taskModel.findOne({ _id: id, tenantId });
    if (!task) {
      throw new NotFoundException(`Task with ID ${id} not found`);
    }

    task.assigneeId = new Types.ObjectId(assigneeId);
    // If task is TODO, change to IN_PROGRESS when assigned
    if (task.status === TaskStatus.TODO) {
      task.status = TaskStatus.IN_PROGRESS;
    }

    const updatedTask = await task.save();
    return this.toResponseDto(updatedTask);
  }

  private validateStatusTransition(currentStatus: TaskStatus, newStatus: TaskStatus): void {
    // Define valid transitions
    const validTransitions: Record<TaskStatus, TaskStatus[]> = {
      [TaskStatus.TODO]: [TaskStatus.IN_PROGRESS, TaskStatus.CANCELLED],
      [TaskStatus.IN_PROGRESS]: [TaskStatus.DONE, TaskStatus.CANCELLED, TaskStatus.TODO],
      [TaskStatus.DONE]: [], // Cannot transition from DONE
      [TaskStatus.CANCELLED]: [TaskStatus.TODO], // Can reopen cancelled tasks
    };

    const allowed = validTransitions[currentStatus] || [];
    if (!allowed.includes(newStatus)) {
      throw new ForbiddenException(
        `Cannot transition task from ${currentStatus} to ${newStatus}`,
      );
    }
  }

  private toResponseDto(task: TaskDocument): TaskResponseDto {
    return {
      id: task._id.toString(),
      tenantId: task.tenantId,
      title: task.title,
      description: task.description,
      status: task.status,
      priority: task.priority,
      assigneeId: task.assigneeId?.toString(),
      createdBy: task.createdBy.toString(),
      dueDate: task.dueDate,
      location: task.location,
      attachments: task.attachments,
      checklist: task.checklist,
      metadata: task.metadata,
      createdAt: (task as any).createdAt || new Date(),
      updatedAt: (task as any).updatedAt || new Date(),
    };
  }
}

