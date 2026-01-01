import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  ConnectedSocket,
  MessageBody,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
// no direct Nest common imports needed here
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

interface AuthenticatedSocket extends Socket {
  userId?: string;
  tenantId?: string;
  userName?: string;
}

interface TaskUpdate {
  taskId: string;
  title: string;
  status: string;
  priority: string;
  assignedTo?: string;
  updatedBy: string;
  updatedAt: Date;
}

interface ChatMessage {
  taskId: string;
  senderId: string;
  senderName: string;
  message: string;
  timestamp: Date;
}

interface UserPresence {
  userId: string;
  userName: string;
  tenantId: string;
  status: 'online' | 'offline';
}

@WebSocketGateway({
  namespace: 'tasks',
  cors: {
    origin: process.env.CORS_ORIGIN || '*',
    credentials: true,
  },
})
export class TasksWebSocketGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer() server!: Server;

  private userPresence = new Map<string, UserPresence>();
  private userSocketMap = new Map<string, string>(); // userId -> socketId

  constructor(
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {}

  async handleConnection(client: AuthenticatedSocket): Promise<void> {
    try {
      // Extract token from query parameters
      const token = client.handshake.auth.token || client.handshake.query.token;

      if (!token) {
        client.disconnect();
        return;
      }

      // Verify JWT token
      const payload = this.jwtService.verify(token, {
        secret: this.configService.get<string>('JWT_SECRET'),
      });

      // Attach user info to socket
      client.userId = payload.sub;
      client.tenantId = payload.tenantId;
      client.userName = payload.email;

      // Join tenant room
      client.join(`tenant:${payload.tenantId}`);

      // Join user room for direct messages
      client.join(`user:${payload.sub}`);

      // Track user presence
      this.userPresence.set(client.id, {
        userId: payload.sub,
        userName: payload.email,
        tenantId: payload.tenantId,
        status: 'online',
      });

      this.userSocketMap.set(payload.sub, client.id);

      // Broadcast user online status to tenant
      this.server
        .to(`tenant:${payload.tenantId}`)
        .emit('user:online', {
          userId: payload.sub,
          userName: payload.email,
          timestamp: new Date(),
        });

      console.log(
        `[WebSocket] User ${payload.email} connected - Room: tenant:${payload.tenantId}`,
      );
    } catch (error) {
      console.error('[WebSocket] Connection error:', error);
      client.disconnect();
    }
  }

  handleDisconnect(client: AuthenticatedSocket): void {
    if (client.userId && client.tenantId) {
      // Remove from presence tracking
      this.userPresence.delete(client.id);
      this.userSocketMap.delete(client.userId);

      // Broadcast user offline status
      this.server
        .to(`tenant:${client.tenantId}`)
        .emit('user:offline', {
          userId: client.userId,
          userName: client.userName,
          timestamp: new Date(),
        });

      console.log(`[WebSocket] User ${client.userName} disconnected`);
    }
  }

  /**
   * Subscribe to task updates for a specific task
   */
  @SubscribeMessage('task:subscribe')
  handleTaskSubscribe(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { taskId: string },
  ): void {
    if (client.userId) {
      const roomName = `task:${data.taskId}`;
      client.join(roomName);
      console.log(
        `[WebSocket] User ${client.userName} subscribed to ${roomName}`,
      );
    }
  }

  /**
   * Unsubscribe from task updates
   */
  @SubscribeMessage('task:unsubscribe')
  handleTaskUnsubscribe(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { taskId: string },
  ): void {
    if (client.userId) {
      const roomName = `task:${data.taskId}`;
      client.leave(roomName);
      console.log(
        `[WebSocket] User ${client.userName} unsubscribed from ${roomName}`,
      );
    }
  }

  /**
   * Broadcast task update to all subscribers
   */
  broadcastTaskUpdate(
    tenantId: string,
    taskId: string,
    update: TaskUpdate,
  ): void {
    // Emit the update object (update already contains taskId)
    this.server.to(`tenant:${tenantId}`).to(`task:${taskId}`).emit('task:updated', update);
  }

  /**
   * Broadcast task assignment change
   */
  broadcastTaskAssignment(
    tenantId: string,
    taskId: string,
    assignedToUserId: string,
    assignedToUserName: string,
    assignedByUserId: string,
    assignedByUserName: string,
  ): void {
    this.server.to(`tenant:${tenantId}`).to(`task:${taskId}`).emit('task:assigned', {
      taskId,
      assignedToUserId,
      assignedToUserName,
      assignedByUserId,
      assignedByUserName,
      timestamp: new Date(),
    });
  }

  /**
   * Handle chat messages on a task
   */
  @SubscribeMessage('chat:message')
  handleChatMessage(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody()
    data: {
      taskId: string;
      message: string;
    },
  ): void {
    if (!client.userId) {
      return;
    }

    const chatMessage: ChatMessage = {
      taskId: data.taskId,
      senderId: client.userId as string,
      senderName: client.userName || 'Unknown',
      message: data.message,
      timestamp: new Date(),
    };

    // Broadcast to task room and tenant room
    this.server
      .to(`tenant:${client.tenantId}`)
      .to(`task:${data.taskId}`)
      .emit('chat:message', chatMessage);

    console.log(
      `[WebSocket] Chat message from ${client.userName} on task ${data.taskId}`,
    );
  }

  /**
   * Get online users in the tenant
   */
  @SubscribeMessage('users:list')
  handleGetUsers(
    @ConnectedSocket() client: AuthenticatedSocket,
  ): UserPresence[] {
    const onlineUsers = Array.from(this.userPresence.values()).filter(
      (user) => user.tenantId === client.tenantId,
    );
    return onlineUsers;
  }

  /**
   * Get presence status of all users
   */
  getOnlineUsersByTenant(tenantId: string): UserPresence[] {
    return Array.from(this.userPresence.values()).filter(
      (user) => user.tenantId === tenantId && user.status === 'online',
    );
  }

  /**
   * Send direct notification to a specific user
   */
  notifyUser(
    userId: string,
    event: string,
    data: any,
  ): void {
    const socketId = this.userSocketMap.get(userId);
    if (socketId) {
      this.server.to(socketId).emit(event, data);
    }
  }
}
