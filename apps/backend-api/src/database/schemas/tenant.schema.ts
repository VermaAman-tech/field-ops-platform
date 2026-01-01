import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type TenantDocument = Tenant & Document;

@Schema({ timestamps: true })
export class Tenant {
  @Prop({ required: true, unique: true })
  name!: string;

  @Prop({ required: true, unique: true, lowercase: true, trim: true })
  subdomain!: string;

  @Prop({ type: Object, default: {} })
  settings!: Record<string, any>;

  @Prop({ default: true })
  isActive!: boolean;
}

export const TenantSchema = SchemaFactory.createForClass(Tenant);

// Indexes
TenantSchema.index({ subdomain: 1 });
TenantSchema.index({ isActive: 1 });

