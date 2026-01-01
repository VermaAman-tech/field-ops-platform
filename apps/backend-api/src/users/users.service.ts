import {
  Injectable,
  NotFoundException,
  ConflictException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from '../database/schemas/user.schema';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { PasswordService } from '../auth/services/password.service';
import { UserResponseDto } from './dto/user-response.dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    private passwordService: PasswordService,
  ) {}

  async create(createUserDto: CreateUserDto, _createdBy: UserDocument): Promise<UserResponseDto> {
    // Check if user already exists
    const existingUser = await this.userModel.findOne({ email: createUserDto.email });
    if (existingUser) {
      throw new ConflictException('User with this email already exists');
    }

    // Hash password
    const passwordHash = await this.passwordService.hashPassword(createUserDto.password);

    // Create user
    const user = new this.userModel({
      email: createUserDto.email,
      passwordHash,
      tenantId: createUserDto.tenantId,
      profile: {
        name: createUserDto.name,
        phone: createUserDto.phone,
      },
      roles: createUserDto.roles || ['user'],
      isActive: true,
    });

    const savedUser = await user.save();
    return this.toResponseDto(savedUser);
  }

  async findAll(tenantId: string): Promise<UserResponseDto[]> {
    const users = await this.userModel.find({ tenantId }).select('-passwordHash');
    return users.map((user) => this.toResponseDto(user));
  }

  async findOne(id: string, tenantId: string): Promise<UserResponseDto> {
    const user = await this.userModel.findOne({ _id: id, tenantId }).select('-passwordHash');
    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }
    return this.toResponseDto(user);
  }

  async findByEmail(email: string): Promise<UserDocument | null> {
    return this.userModel.findOne({ email: email.toLowerCase() });
  }

  async update(
    id: string,
    updateUserDto: UpdateUserDto,
    tenantId: string,
  ): Promise<UserResponseDto> {
    const user = await this.userModel.findOne({ _id: id, tenantId });
    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    // Update fields
    if (updateUserDto.name !== undefined) {
      user.profile.name = updateUserDto.name;
    }
    if (updateUserDto.phone !== undefined) {
      user.profile.phone = updateUserDto.phone;
    }
    if (updateUserDto.avatar !== undefined) {
      user.profile.avatar = updateUserDto.avatar;
    }
    if (updateUserDto.roles !== undefined) {
      user.roles = updateUserDto.roles;
    }
    if (updateUserDto.isActive !== undefined) {
      user.isActive = updateUserDto.isActive;
    }

    const updatedUser = await user.save();
    return this.toResponseDto(updatedUser);
  }

  async remove(id: string, tenantId: string, currentUser: UserDocument): Promise<void> {
    const user = await this.userModel.findOne({ _id: id, tenantId });
    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    // Prevent self-deletion
    if (user._id.toString() === currentUser._id.toString()) {
      throw new ForbiddenException('Cannot delete your own account');
    }

    await this.userModel.deleteOne({ _id: id, tenantId });
  }

  async getProfile(userId: string): Promise<UserResponseDto> {
    const user = await this.userModel.findById(userId).select('-passwordHash');
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return this.toResponseDto(user);
  }

  async updateProfile(userId: string, updateUserDto: UpdateUserDto): Promise<UserResponseDto> {
    const user = await this.userModel.findById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Users can only update their profile (name, phone, avatar), not roles or isActive
    if (updateUserDto.name !== undefined) {
      user.profile.name = updateUserDto.name;
    }
    if (updateUserDto.phone !== undefined) {
      user.profile.phone = updateUserDto.phone;
    }
    if (updateUserDto.avatar !== undefined) {
      user.profile.avatar = updateUserDto.avatar;
    }

    const updatedUser = await user.save();
    return this.toResponseDto(updatedUser);
  }

  private toResponseDto(user: UserDocument): UserResponseDto {
    return {
      id: user._id.toString(),
      email: user.email,
      tenantId: user.tenantId,
      roles: user.roles,
      profile: user.profile,
      isActive: user.isActive,
      createdAt: (user as any).createdAt || new Date(),
      updatedAt: (user as any).updatedAt || new Date(),
      lastLoginAt: user.lastLoginAt,
    };
  }
}

