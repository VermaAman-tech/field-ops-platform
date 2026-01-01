import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Task } from '../models/task.model';

export interface TaskQuery {
  status?: string[];
  priority?: string;
  assigneeId?: string;
  search?: string;
  page?: number;
  limit?: number;
}

export interface TaskListResponse {
  tasks: Task[];
  total: number;
  page: number;
  limit: number;
}

@Injectable({
  providedIn: 'root',
})
export class TaskService {
  private apiUrl = `${environment.apiUrl}/tasks`;

  constructor(private http: HttpClient) {}

  getTasks(query?: TaskQuery): Observable<TaskListResponse> {
    let params = new HttpParams();
    if (query) {
      if (query.status) {
        query.status.forEach((s) => {
          params = params.append('status', s);
        });
      }
      if (query.priority) {
        params = params.set('priority', query.priority);
      }
      if (query.search) {
        params = params.set('search', query.search);
      }
      if (query.page) {
        params = params.set('page', query.page.toString());
      }
      if (query.limit) {
        params = params.set('limit', query.limit.toString());
      }
    }
    return this.http.get<TaskListResponse>(this.apiUrl, { params });
  }

  getTask(id: string): Observable<Task> {
    return this.http.get<Task>(`${this.apiUrl}/${id}`);
  }

  createTask(task: Partial<Task>): Observable<Task> {
    return this.http.post<Task>(this.apiUrl, task);
  }

  updateTask(id: string, task: Partial<Task>): Observable<Task> {
    return this.http.patch<Task>(`${this.apiUrl}/${id}`, task);
  }

  deleteTask(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  assignTask(id: string, assigneeId: string): Observable<Task> {
    return this.http.patch<Task>(`${this.apiUrl}/${id}/assign`, null, {
      params: { assigneeId },
    });
  }
}

