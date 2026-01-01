import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatInputModule } from '@angular/material/input';
import { FormsModule } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { TaskService } from '../../../core/services/task.service';
import { Task } from '../../../core/models/task.model';
import { CreateTaskDialogComponent } from '../create-task-dialog/create-task-dialog.component';

@Component({
  selector: 'app-task-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatCardModule,
    MatFormFieldModule,
    MatSelectModule,
    MatInputModule,
    FormsModule,
  ],
  template: `
    <div class="task-list-container">
      <mat-card>
        <mat-card-header>
          <mat-card-title>Tasks</mat-card-title>
          <div class="header-actions">
            <button mat-raised-button color="primary" (click)="createTask()">
              <mat-icon>add</mat-icon> New Task
            </button>
          </div>
        </mat-card-header>
        <mat-card-content>
          <div class="filters">
            <mat-form-field appearance="outline">
              <mat-label>Status</mat-label>
              <mat-select [(ngModel)]="selectedStatus" (selectionChange)="loadTasks()">
                <mat-option value="">All</mat-option>
                <mat-option value="todo">Todo</mat-option>
                <mat-option value="in_progress">In Progress</mat-option>
                <mat-option value="done">Done</mat-option>
                <mat-option value="cancelled">Cancelled</mat-option>
              </mat-select>
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>Search</mat-label>
              <input matInput [(ngModel)]="searchQuery" (ngModelChange)="loadTasks()" placeholder="Search tasks...">
            </mat-form-field>
          </div>

          <div class="sort-controls">
            <span class="sort-label">Sort by:</span>
            <button 
              mat-stroked-button 
              [color]="sortBy === 'title' ? 'primary' : ''"
              (click)="changeSortBy('title')">
              Title {{ sortBy === 'title' ? (sortOrder === 'asc' ? '↑' : '↓') : '' }}
            </button>
            <button 
              mat-stroked-button 
              [color]="sortBy === 'priority' ? 'primary' : ''"
              (click)="changeSortBy('priority')">
              Priority {{ sortBy === 'priority' ? (sortOrder === 'asc' ? '↑' : '↓') : '' }}
            </button>
            <button 
              mat-stroked-button 
              [color]="sortBy === 'status' ? 'primary' : ''"
              (click)="changeSortBy('status')">
              Status {{ sortBy === 'status' ? (sortOrder === 'asc' ? '↑' : '↓') : '' }}
            </button>
            <button 
              mat-stroked-button 
              [color]="sortBy === 'dueDate' ? 'primary' : ''"
              (click)="changeSortBy('dueDate')">
              Due Date {{ sortBy === 'dueDate' ? (sortOrder === 'asc' ? '↑' : '↓') : '' }}
            </button>
          </div>

          <table mat-table [dataSource]="tasks" class="task-table">
            <ng-container matColumnDef="title">
              <th mat-header-cell *matHeaderCellDef>Title</th>
              <td mat-cell *matCellDef="let task">{{ task.title }}</td>
            </ng-container>

            <ng-container matColumnDef="status">
              <th mat-header-cell *matHeaderCellDef>Status</th>
              <td mat-cell *matCellDef="let task">
                <mat-chip [class]="'status-' + task.status">{{ task.status }}</mat-chip>
              </td>
            </ng-container>

            <ng-container matColumnDef="priority">
              <th mat-header-cell *matHeaderCellDef>Priority</th>
              <td mat-cell *matCellDef="let task">
                <mat-chip [class]="'priority-' + task.priority">{{ task.priority }}</mat-chip>
              </td>
            </ng-container>

            <ng-container matColumnDef="dueDate">
              <th mat-header-cell *matHeaderCellDef>Due Date</th>
              <td mat-cell *matCellDef="let task">{{ task.dueDate | date:'short' }}</td>
            </ng-container>

            <ng-container matColumnDef="actions">
              <th mat-header-cell *matHeaderCellDef>Actions</th>
              <td mat-cell *matCellDef="let task">
                <button mat-icon-button (click)="viewTask(task.id)">
                  <mat-icon>visibility</mat-icon>
                </button>
              </td>
            </ng-container>

            <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
            <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
          </table>

          <div *ngIf="tasks.length === 0" class="no-tasks">
            <p>No tasks found. Create your first task!</p>
          </div>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .task-list-container {
      padding: 20px;
    }
    .header-actions {
      margin-left: auto;
    }
    .filters {
      display: flex;
      gap: 20px;
      margin-bottom: 20px;
    }
    .sort-controls {
      display: flex;
      gap: 10px;
      margin-bottom: 20px;
      align-items: center;
      flex-wrap: wrap;
    }
    .sort-label {
      font-weight: 500;
      font-size: 14px;
    }
    .task-table {
      width: 100%;
    }
    .status-todo { background-color: #e3f2fd; }
    .status-in_progress { background-color: #fff3e0; }
    .status-done { background-color: #e8f5e9; }
    .status-cancelled { background-color: #fce4ec; }
    .priority-low { background-color: #e8f5e9; }
    .priority-medium { background-color: #fff3e0; }
    .priority-high { background-color: #ffebee; }
    .priority-urgent { background-color: #fce4ec; }
    .no-tasks {
      text-align: center;
      padding: 40px;
    }
  `],
})
export class TaskListComponent implements OnInit {
  tasks: Task[] = [];
  displayedColumns: string[] = ['title', 'status', 'priority', 'dueDate', 'actions'];
  selectedStatus = '';
  searchQuery = '';
  sortBy: 'title' | 'priority' | 'status' | 'dueDate' = 'title';
  sortOrder: 'asc' | 'desc' = 'asc';
  private readonly SORT_STORAGE_KEY = 'taskListSort';

  constructor(
    private taskService: TaskService,
    private router: Router,
    private dialog: MatDialog,
  ) {
    this.loadSortPreference();
  }

  ngOnInit(): void {
    this.loadTasks();
  }

  private loadSortPreference(): void {
    const saved = localStorage.getItem(this.SORT_STORAGE_KEY);
    if (saved) {
      try {
        const { sortBy, sortOrder } = JSON.parse(saved);
        this.sortBy = sortBy;
        this.sortOrder = sortOrder;
      } catch {
        // If parsing fails, use defaults
      }
    }
  }

  private saveSortPreference(): void {
    localStorage.setItem(
      this.SORT_STORAGE_KEY,
      JSON.stringify({ sortBy: this.sortBy, sortOrder: this.sortOrder })
    );
  }

  loadTasks(): void {
    const query: any = {};
    if (this.selectedStatus) {
      query.status = [this.selectedStatus];
    }
    if (this.searchQuery) {
      query.search = this.searchQuery;
    }

    this.taskService.getTasks(query).subscribe({
      next: (response) => {
        this.tasks = this.sortTasks(response.tasks);
      },
      error: (error) => {
        console.error('Error loading tasks:', error);
      },
    });
  }

  private sortTasks(tasksToSort: Task[]): Task[] {
    const sorted = [...tasksToSort].sort((a, b) => {
      let compareA: any;
      let compareB: any;

      switch (this.sortBy) {
        case 'title':
          compareA = a.title.toLowerCase();
          compareB = b.title.toLowerCase();
          break;
        case 'priority':
          const priorityOrder = { low: 1, medium: 2, high: 3, urgent: 4 };
          compareA = priorityOrder[a.priority as keyof typeof priorityOrder] || 0;
          compareB = priorityOrder[b.priority as keyof typeof priorityOrder] || 0;
          break;
        case 'status':
          compareA = a.status.toLowerCase();
          compareB = b.status.toLowerCase();
          break;
        case 'dueDate':
          compareA = a.dueDate ? new Date(a.dueDate).getTime() : Infinity;
          compareB = b.dueDate ? new Date(b.dueDate).getTime() : Infinity;
          break;
        default:
          return 0;
      }

      if (compareA < compareB) {
        return this.sortOrder === 'asc' ? -1 : 1;
      }
      if (compareA > compareB) {
        return this.sortOrder === 'asc' ? 1 : -1;
      }
      return 0;
    });

    return sorted;
  }

  changeSortBy(field: 'title' | 'priority' | 'status' | 'dueDate'): void {
    if (this.sortBy === field) {
      // Toggle sort order if same field clicked
      this.sortOrder = this.sortOrder === 'asc' ? 'desc' : 'asc';
    } else {
      // New field, default to ascending
      this.sortBy = field;
      this.sortOrder = 'asc';
    }
    this.saveSortPreference();
    this.loadTasks();
  }

  createTask(): void {
    const dialogRef = this.dialog.open(CreateTaskDialogComponent, {
      width: '500px',
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        // Task was created, reload the task list
        this.loadTasks();
      }
    });
  }

  viewTask(id: string): void {
    this.router.navigate(['/tasks', id]);
  }
}

