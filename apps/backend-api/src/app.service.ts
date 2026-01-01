import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getInfo() {
    return {
      name: 'Field Ops Platform API',
      version: '0.1.0',
      description: 'Real-time Collaborative Field Operations Platform',
      status: 'running',
    };
  }
}

