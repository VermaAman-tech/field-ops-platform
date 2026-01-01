import { ApiProperty } from '@nestjs/swagger';

export class UserResponseDto {
  @ApiProperty({ example: '507f1f77bcf86cd799439011' })
  id!: string;

  @ApiProperty({ example: 'user@example.com' })
  email!: string;

  @ApiProperty({ example: 'tenant-123' })
  tenantId!: string;

  @ApiProperty({ example: ['user'] })
  roles!: string[];

  @ApiProperty({
    example: {
      name: 'John Doe',
      avatar: null,
      phone: null,
    },
  })
  profile!: {
    name: string;
    avatar?: string;
    phone?: string;
  };

  @ApiProperty({ example: true })
  isActive!: boolean;

  @ApiProperty({ example: '2024-01-01T00:00:00.000Z' })
  createdAt!: Date;

  @ApiProperty({ example: '2024-01-01T00:00:00.000Z' })
  updatedAt!: Date;

  @ApiProperty({ example: '2024-01-01T00:00:00.000Z', required: false })
  lastLoginAt?: Date;
}

