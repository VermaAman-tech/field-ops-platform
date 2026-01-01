import { Injectable } from '@angular/core';
import { io, Socket } from 'socket.io-client';
import { BehaviorSubject, Subject } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthService } from './auth.service';

export interface ChatMessage {
  taskId: string;
  senderId: string;
  senderName: string;
  message: string;
  timestamp: Date;
}

export interface TaskAssignment {
  taskId: string;
  assignedToUserId: string;
  assignedToUserName: string;
  assignedByUserId: string;
  assignedByUserName: string;
  timestamp: Date;
}

export interface UserPresence {
  userId: string;
  userName: string;
  status: 'online' | 'offline';
}

@Injectable({
  providedIn: 'root',
})
export class WebSocketService {
  private socket: Socket | null = null;
  private connectedSubject = new BehaviorSubject<boolean>(false);
  public connected$ = this.connectedSubject.asObservable();

  private onlineUsersSubject = new BehaviorSubject<UserPresence[]>([]);
  public onlineUsers$ = this.onlineUsersSubject.asObservable();

  private chatMessagesSubject = new Subject<ChatMessage>();
  public chatMessages$ = this.chatMessagesSubject.asObservable();

  private taskAssignmentsSubject = new Subject<TaskAssignment>();
  public taskAssignments$ = this.taskAssignmentsSubject.asObservable();

  private taskUpdatesSubject = new Subject<any>();
  public taskUpdates$ = this.taskUpdatesSubject.asObservable();

  constructor(private authService: AuthService) {
    this.authService.currentUser$.subscribe((user) => {
      if (user) {
        this.connect();
      } else {
        this.disconnect();
      }
    });
  }

  private connect(): void {
    if (this.socket?.connected) {
      return;
    }

    const token = this.authService.getAccessToken();
    if (!token) {
      return;
    }

    const wsUrl = environment.apiUrl.replace('http', 'ws');
    this.socket = io(`${wsUrl.replace('/api', '')}/tasks`, {
      auth: {
        token,
      },
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      reconnectionAttempts: 5,
    });

    // Connection events
    this.socket.on('connect', () => {
      console.log('[WebSocket] Connected');
      this.connectedSubject.next(true);
    });

    this.socket.on('disconnect', () => {
      console.log('[WebSocket] Disconnected');
      this.connectedSubject.next(false);
    });

    this.socket.on('connect_error', (error: any) => {
      console.error('[WebSocket] Connection error:', error);
    });

    // User presence events
    this.socket.on('user:online', (data: any) => {
      console.log('[WebSocket] User online:', data);
      const normalizedData: UserPresence = {
        userId: data.userId,
        userName: data.userName,
        status: 'online',
      };
      const users = this.onlineUsersSubject.value;
      const index = users.findIndex((u) => u.userId === normalizedData.userId);
      if (index === -1) {
        users.push(normalizedData);
      } else {
        users[index].status = 'online';
      }
      this.onlineUsersSubject.next([...users]);
    });

    this.socket.on('user:offline', (data: any) => {
      console.log('[WebSocket] User offline:', data);
      const users = this.onlineUsersSubject.value.map((u) => {
        if (u.userId === data.userId) {
          const normalized: UserPresence = { ...u, status: 'offline' };
          return normalized;
        }
        return u;
      });
      this.onlineUsersSubject.next(users);
    });

    // Chat messages
    this.socket.on('chat:message', (message: ChatMessage) => {
      message.timestamp = new Date(message.timestamp);
      this.chatMessagesSubject.next(message);
    });

    // Task assignments
    this.socket.on('task:assigned', (data: TaskAssignment) => {
      data.timestamp = new Date(data.timestamp);
      this.taskAssignmentsSubject.next(data);
    });

    // Task updates
    this.socket.on('task:updated', (data: any) => {
      data.updatedAt = new Date(data.updatedAt);
      this.taskUpdatesSubject.next(data);
    });
  }

  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.connectedSubject.next(false);
    }
  }

  /**
   * Subscribe to a specific task for real-time updates
   */
  subscribeToTask(taskId: string): void {
    if (this.socket?.connected) {
      this.socket.emit('task:subscribe', { taskId });
    }
  }

  /**
   * Unsubscribe from a task
   */
  unsubscribeFromTask(taskId: string): void {
    if (this.socket?.connected) {
      this.socket.emit('task:unsubscribe', { taskId });
    }
  }

  /**
   * Send a chat message on a task
   */
  sendChatMessage(taskId: string, message: string): void {
    if (this.socket?.connected) {
      this.socket.emit('chat:message', {
        taskId,
        message,
      });
    }
  }

  /**
   * Get list of online users
   */
  getOnlineUsers(): void {
    if (this.socket?.connected) {
      this.socket.emit('users:list', (users: UserPresence[]) => {
        // Normalize status values to the union type 'online' | 'offline'
        const normalized = (users as any[]).map((u) => ({
          userId: u.userId,
          userName: u.userName,
          status: u.status === 'online' ? 'online' : 'offline',
        })) as UserPresence[];
        this.onlineUsersSubject.next(normalized);
      });
    }
  }
}
