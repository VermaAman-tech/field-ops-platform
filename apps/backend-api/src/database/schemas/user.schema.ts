import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type UserDocument = User & Document;

@Schema({ timestamps: true })
export class User {
  @Prop({ required: true, unique: true, lowercase: true, trim: true })
  email!: string;

  @Prop({ required: true })
  passwordHash!: string;

  @Prop({ required: true })
  tenantId!: string;

  @Prop({ type: [String], default: [] })
  roles!: string[];

  @Prop({
    type: {
      name: { type: String, required: true },
      avatar: { type: String, default: null },
      phone: { type: String, default: null },
    },
    required: true,
  })
  profile!: {
    name: string;
    avatar?: string;
    phone?: string;
  };

  @Prop({ default: true })
  isActive!: boolean;

  @Prop({ default: null })
  lastLoginAt?: Date;
}

export const UserSchema = SchemaFactory.createForClass(User);

// Indexes
UserSchema.index({ email: 1 });
UserSchema.index({ tenantId: 1 });
UserSchema.index({ tenantId: 1, email: 1 });

