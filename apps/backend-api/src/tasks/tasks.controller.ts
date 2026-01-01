import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Query,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
import { TasksService } from './tasks.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { TaskQueryDto } from './dto/task-query.dto';
import { TaskResponseDto } from './dto/task-response.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { UserDocument } from '../database/schemas/user.schema';
import { TasksWebSocketGateway } from './tasks-websocket.gateway';

@ApiTags('Tasks')
@Controller('tasks')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class TasksController {
  constructor(
    private readonly tasksService: TasksService,
    private readonly wsGateway: TasksWebSocketGateway,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a new task' })
  @ApiResponse({ status: 201, description: 'Task created successfully', type: TaskResponseDto })
  async create(
    @Body() createTaskDto: CreateTaskDto,
    @CurrentUser() currentUser: UserDocument,
  ): Promise<TaskResponseDto> {
    return this.tasksService.create(
      createTaskDto,
      currentUser.tenantId,
      currentUser._id.toString(),
    );
  }

  @Get()
  @ApiOperation({ summary: 'Get all tasks with filtering and pagination' })
  @ApiResponse({ status: 200, description: 'List of tasks with pagination' })
  async findAll(
    @Query() query: TaskQueryDto,
    @CurrentUser() currentUser: UserDocument,
  ): Promise<{
    tasks: TaskResponseDto[];
    total: number;
    page: number;
    limit: number;
  }> {
    return this.tasksService.findAll(query, currentUser.tenantId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get task by ID' })
  @ApiParam({ name: 'id', description: 'Task ID' })
  @ApiResponse({ status: 200, description: 'Task details', type: TaskResponseDto })
  @ApiResponse({ status: 404, description: 'Task not found' })
  async findOne(
    @Param('id') id: string,
    @CurrentUser() currentUser: UserDocument,
  ): Promise<TaskResponseDto> {
    return this.tasksService.findOne(id, currentUser.tenantId);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update task by ID' })
  @ApiParam({ name: 'id', description: 'Task ID' })
  @ApiResponse({ status: 200, description: 'Task updated', type: TaskResponseDto })
  @ApiResponse({ status: 404, description: 'Task not found' })
  @ApiResponse({ status: 403, description: 'Invalid status transition' })
  async update(
    @Param('id') id: string,
    @Body() updateTaskDto: UpdateTaskDto,
    @CurrentUser() currentUser: UserDocument,
  ): Promise<TaskResponseDto> {
    return this.tasksService.update(id, updateTaskDto, currentUser.tenantId);
  }

  @Patch(':id/assign')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Assign task to a user' })
  @ApiParam({ name: 'id', description: 'Task ID' })
  @ApiQuery({ name: 'assigneeId', description: 'User ID to assign task to' })
  @ApiResponse({ status: 200, description: 'Task assigned', type: TaskResponseDto })
  @ApiResponse({ status: 404, description: 'Task not found' })
  async assignTask(
    @Param('id') id: string,
    @Query('assigneeId') assigneeId: string,
    @CurrentUser() currentUser: UserDocument,
  ): Promise<TaskResponseDto> {
    const result = await this.tasksService.assignTask(id, assigneeId, currentUser.tenantId);
    
    // Broadcast assignment via WebSocket
    this.wsGateway.broadcastTaskAssignment(
      currentUser.tenantId,
      id,
      assigneeId,
      'Assignee', // Will be user name in a real scenario
      currentUser._id.toString(),
      currentUser.email,
    );

    return result;
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete task by ID' })
  @ApiParam({ name: 'id', description: 'Task ID' })
  @ApiResponse({ status: 200, description: 'Task deleted successfully' })
  @ApiResponse({ status: 404, description: 'Task not found' })
  async remove(
    @Param('id') id: string,
    @CurrentUser() currentUser: UserDocument,
  ): Promise<{ message: string }> {
    await this.tasksService.remove(id, currentUser.tenantId);
    return { message: 'Task deleted successfully' };
  }
}

