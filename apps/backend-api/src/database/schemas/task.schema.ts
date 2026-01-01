import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type TaskDocument = Task & Document;

export enum TaskStatus {
  TODO = 'todo',
  IN_PROGRESS = 'in_progress',
  DONE = 'done',
  CANCELLED = 'cancelled',
}

export enum TaskPriority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  URGENT = 'urgent',
}

@Schema({ timestamps: true })
export class Task {
  @Prop({ required: true })
  tenantId!: string;

  @Prop({ required: true })
  title!: string;

  @Prop({ default: '' })
  description!: string;

  @Prop({ enum: TaskStatus, default: TaskStatus.TODO })
  status!: TaskStatus;

  @Prop({ enum: TaskPriority, default: TaskPriority.MEDIUM })
  priority!: TaskPriority;

  @Prop({ type: Types.ObjectId, ref: 'User', default: null })
  assigneeId?: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  createdBy!: Types.ObjectId;

  @Prop({ default: null })
  dueDate?: Date;

  @Prop({
    type: {
      lat: { type: Number, default: null },
      lng: { type: Number, default: null },
      address: { type: String, default: null },
    },
    default: null,
  })
  location?: {
    lat?: number;
    lng?: number;
    address?: string;
  };

  @Prop({
    type: [
      {
        url: { type: String, required: true },
        storageKey: { type: String, required: true },
        uploadedAt: { type: Date, default: Date.now },
        fileName: { type: String, required: true },
        fileSize: { type: Number, required: true },
        mimeType: { type: String, required: true },
      },
    ],
    default: [],
  })
  attachments!: Array<{
    url: string;
    storageKey: string;
    uploadedAt: Date;
    fileName: string;
    fileSize: number;
    mimeType: string;
  }>;

  @Prop({
    type: [
      {
        id: { type: String, required: true },
        text: { type: String, required: true },
        completed: { type: Boolean, default: false },
        completedAt: { type: Date, default: null },
      },
    ],
    default: [],
  })
  checklist!: Array<{
    id: string;
    text: string;
    completed: boolean;
    completedAt?: Date;
  }>;

  @Prop({ type: Object, default: {} })
  metadata!: Record<string, any>;
}

export const TaskSchema = SchemaFactory.createForClass(Task);

// Indexes
TaskSchema.index({ tenantId: 1 });
TaskSchema.index({ tenantId: 1, status: 1 });
TaskSchema.index({ tenantId: 1, assigneeId: 1 });
TaskSchema.index({ tenantId: 1, createdBy: 1 });
TaskSchema.index({ tenantId: 1, dueDate: 1 });
TaskSchema.index({ createdAt: -1 });

