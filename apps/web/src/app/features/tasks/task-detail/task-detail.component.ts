import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { TaskService } from '../../../core/services/task.service';
import { WebSocketService } from '../../../core/services/websocket.service';
import { UsersService } from '../../../core/services/users.service';
import { Task } from '../../../core/models/task.model';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'app-task-detail',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatButtonModule,
    MatChipsModule,
    MatIconModule,
    MatSelectModule,
    MatFormFieldModule,
    MatInputModule,
    ReactiveFormsModule,
    FormsModule,
  ],
  template: `
    <div class="task-detail-container">
      <mat-card *ngIf="task">
        <mat-card-header>
          <mat-card-title>{{ task.title }}</mat-card-title>
          <div class="header-actions">
            <button mat-button (click)="goBack()">
              <mat-icon>arrow_back</mat-icon> Back
            </button>
          </div>
        </mat-card-header>
        <mat-card-content>
          <div class="task-info">
            <p><strong>Description:</strong> {{ task.description || 'No description' }}</p>
            <p><strong>Status:</strong> <mat-chip [class]="'status-' + task.status">{{ task.status }}</mat-chip></p>
            <p><strong>Priority:</strong> <mat-chip [class]="'priority-' + task.priority">{{ task.priority }}</mat-chip></p>
            <p *ngIf="task.dueDate"><strong>Due Date:</strong> {{ task.dueDate | date:'short' }}</p>
            <p *ngIf="task.location"><strong>Location:</strong> {{ task.location.address || 'Lat: ' + task.location.lat + ', Lng: ' + task.location.lng }}</p>
            
            <div class="assignment-section">
              <mat-form-field appearance="outline">
                <mat-label>Assign To</mat-label>
                <mat-select [(ngModel)]="selectedAssignee" (selectionChange)="assignTask()">
                  <mat-option value="">Unassigned</mat-option>
                  <mat-option *ngFor="let user of availableUsers" [value]="user._id">
                    {{ user.profile?.name || user.email }}
                  </mat-option>
                </mat-select>
              </mat-form-field>
              <p *ngIf="task.assigneeId"><strong>Currently Assigned To:</strong> {{ assigneeName }}</p>
            </div>
          </div>
        </mat-card-content>
      </mat-card>

      <mat-card class="chat-card">
        <mat-card-header>
          <mat-card-title>Live Chat</mat-card-title>
          <div class="online-users">
            <span *ngFor="let user of onlineUsers" class="user-badge">
              {{ user.userName }} <mat-icon *ngIf="user.status === 'online'" class="online-indicator">circle</mat-icon>
            </span>
          </div>
        </mat-card-header>
        <mat-card-content>
          <div class="chat-messages">
            <div *ngFor="let msg of chatMessages" class="message" [class.own]="msg.senderId === currentUserId">
              <strong>{{ msg.senderName }}</strong>
              <p>{{ msg.message }}</p>
              <small>{{ msg.timestamp | date:'short' }}</small>
            </div>
          </div>

          <div class="chat-input">
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Send message...</mat-label>
              <input matInput [(ngModel)]="newMessage" (keyup.enter)="sendMessage()" placeholder="Type a message...">
            </mat-form-field>
            <button mat-raised-button color="primary" (click)="sendMessage()" [disabled]="!newMessage.trim()">
              <mat-icon>send</mat-icon>
            </button>
          </div>
        </mat-card-content>
      </mat-card>

      <div *ngIf="!task" class="loading">
        <p>Loading task...</p>
      </div>
    </div>
  `,
  styles: [`
    .task-detail-container {
      padding: 20px;
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 20px;
    }
    @media (max-width: 1024px) {
      .task-detail-container {
        grid-template-columns: 1fr;
      }
    }
    .header-actions {
      margin-left: auto;
    }
    .task-info {
      padding: 20px 0;
    }
    .task-info p {
      margin: 10px 0;
    }
    .assignment-section {
      margin-top: 20px;
      padding-top: 20px;
      border-top: 1px solid #e0e0e0;
    }
    .chat-card {
      display: flex;
      flex-direction: column;
      height: 600px;
    }
    mat-card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .online-users {
      display: flex;
      gap: 10px;
      flex-wrap: wrap;
    }
    .user-badge {
      display: inline-block;
      padding: 4px 8px;
      background-color: #f5f5f5;
      border-radius: 12px;
      font-size: 12px;
      display: flex;
      align-items: center;
      gap: 4px;
    }
    .online-indicator {
      color: #4caf50;
      font-size: 12px;
      width: 12px;
      height: 12px;
    }
    .chat-messages {
      flex: 1;
      overflow-y: auto;
      padding: 10px;
      margin-bottom: 10px;
      background-color: #fafafa;
      border-radius: 4px;
      max-height: 400px;
    }
    .message {
      margin-bottom: 10px;
      padding: 8px;
      background-color: white;
      border-radius: 4px;
      border-left: 3px solid #2196f3;
    }
    .message.own {
      background-color: #e3f2fd;
      border-left-color: #4caf50;
      margin-left: auto;
      max-width: 80%;
    }
    .message strong {
      font-size: 12px;
      color: #666;
    }
    .message p {
      margin: 5px 0;
      word-break: break-word;
    }
    .message small {
      font-size: 10px;
      color: #999;
    }
    .chat-input {
      display: flex;
      gap: 10px;
      align-items: flex-end;
    }
    .full-width {
      width: 100%;
    }
    .loading {
      text-align: center;
      padding: 40px;
    }
  `],
})
export class TaskDetailComponent implements OnInit, OnDestroy {
  task: Task | null = null;
  taskId: string | null = null;
  selectedAssignee: string = '';
  assigneeName: string = '';
  currentUserId: string = '';
  
  availableUsers: any[] = [];
  onlineUsers: any[] = [];
  chatMessages: any[] = [];
  newMessage: string = '';

  private destroy$ = new Subject<void>();

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private taskService: TaskService,
    private webSocketService: WebSocketService,
    private usersService: UsersService,
  ) {}

  ngOnInit(): void {
    this.taskId = this.route.snapshot.paramMap.get('id');
    if (this.taskId) {
      this.loadTask();
      this.loadUsers();
      this.webSocketService.subscribeToTask(this.taskId);
      this.setupWebSocketListeners();
    }
  }

  ngOnDestroy(): void {
    if (this.taskId) {
      this.webSocketService.unsubscribeFromTask(this.taskId);
    }
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadTask(): void {
    if (!this.taskId) return;
    this.taskService.getTask(this.taskId).subscribe({
      next: (task) => {
        this.task = task;
        this.selectedAssignee = task.assigneeId || '';
        if (task.assigneeId) {
          const assignee = this.availableUsers.find((u) => u._id === task.assigneeId);
          this.assigneeName = assignee ? (assignee.profile?.name || assignee.email) : 'Unknown';
        }
      },
      error: (error) => {
        console.error('Error loading task:', error);
        this.router.navigate(['/tasks']);
      },
    });
  }

  loadUsers(): void {
    this.usersService.getAllUsers().subscribe({
      next: (users) => {
        this.availableUsers = users;
      },
      error: (error) => {
        console.error('Error loading users:', error);
      },
    });
  }

  setupWebSocketListeners(): void {
    // Listen for chat messages
    this.webSocketService.chatMessages$
      .pipe(takeUntil(this.destroy$))
      .subscribe((message) => {
        this.chatMessages.push(message);
      });

    // Listen for task assignments
    this.webSocketService.taskAssignments$
      .pipe(takeUntil(this.destroy$))
      .subscribe((assignment) => {
        if (assignment.taskId === this.taskId) {
          this.selectedAssignee = assignment.assignedToUserId;
          this.loadTask();
        }
      });

    // Listen for online users
    this.webSocketService.onlineUsers$
      .pipe(takeUntil(this.destroy$))
      .subscribe((users) => {
        this.onlineUsers = users;
      });

    this.webSocketService.getOnlineUsers();
  }

  assignTask(): void {
    if (!this.taskId) return;
    if (!this.selectedAssignee) {
      return;
    }
    this.taskService.assignTask(this.taskId, this.selectedAssignee).subscribe({
      next: () => {
        const assignee = this.availableUsers.find((u) => u._id === this.selectedAssignee);
        this.assigneeName = assignee ? (assignee.profile?.name || assignee.email) : 'Unknown';
      },
      error: (error) => {
        console.error('Error assigning task:', error);
      },
    });
  }

  sendMessage(): void {
    if (!this.taskId || !this.newMessage.trim()) return;
    this.webSocketService.sendChatMessage(this.taskId, this.newMessage);
    this.newMessage = '';
  }

  goBack(): void {
    this.router.navigate(['/tasks']);
  }
}

