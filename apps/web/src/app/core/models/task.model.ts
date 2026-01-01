export interface Task {
  id: string;
  tenantId: string;
  title: string;
  description?: string;
  status: 'todo' | 'in_progress' | 'done' | 'cancelled';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  assigneeId?: string;
  createdBy: string;
  dueDate?: Date;
  location?: {
    lat?: number;
    lng?: number;
    address?: string;
  };
  attachments: Array<{
    url: string;
    storageKey: string;
    uploadedAt: Date;
    fileName: string;
    fileSize: number;
    mimeType: string;
  }>;
  checklist: Array<{
    id: string;
    text: string;
    completed: boolean;
    completedAt?: Date;
  }>;
  metadata: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}

