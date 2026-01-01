import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { TaskStatus, TaskPriority } from '../../database/schemas/task.schema';

export class TaskResponseDto {
  @ApiProperty({ example: '507f1f77bcf86cd799439011' })
  id!: string;

  @ApiProperty({ example: 'tenant-123' })
  tenantId!: string;

  @ApiProperty({ example: 'Inspect Site A' })
  title!: string;

  @ApiPropertyOptional({ example: 'Perform safety inspection' })
  description?: string;

  @ApiProperty({ enum: TaskStatus, example: TaskStatus.TODO })
  status!: TaskStatus;

  @ApiProperty({ enum: TaskPriority, example: TaskPriority.HIGH })
  priority!: TaskPriority;

  @ApiPropertyOptional({ example: '507f1f77bcf86cd799439011' })
  assigneeId?: string;

  @ApiProperty({ example: '507f1f77bcf86cd799439011' })
  createdBy!: string;

  @ApiPropertyOptional({ example: '2024-12-31T23:59:59.000Z' })
  dueDate?: Date;

  @ApiPropertyOptional({
    example: {
      lat: 40.7128,
      lng: -74.006,
      address: '123 Main St',
    },
  })
  location?: {
    lat?: number;
    lng?: number;
    address?: string;
  };

  @ApiPropertyOptional({ example: [] })
  attachments!: Array<{
    url: string;
    storageKey: string;
    uploadedAt: Date;
    fileName: string;
    fileSize: number;
    mimeType: string;
  }>;

  @ApiPropertyOptional({ example: [] })
  checklist!: Array<{
    id: string;
    text: string;
    completed: boolean;
    completedAt?: Date;
  }>;

  @ApiPropertyOptional({ example: {} })
  metadata!: Record<string, any>;

  @ApiProperty({ example: '2024-01-01T00:00:00.000Z' })
  createdAt!: Date;

  @ApiProperty({ example: '2024-01-01T00:00:00.000Z' })
  updatedAt!: Date;
}

