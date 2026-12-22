import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose, { HydratedDocument, Types } from 'mongoose';
import { User } from '../../users/schemas/user.schema';
import { TaskPriority } from '../enums/task-priority.enum';
import { TaskStatus } from '../enums/task-status.enum';

export type TaskDocument = HydratedDocument<Task>;

@Schema({ timestamps: true, versionKey: false })
export class Task {
  @Prop({ required: true, maxlength: 120 })
  title: string;

  @Prop({ required: true, maxlength: 2000 })
  description: string;

  @Prop({ enum: Object.values(TaskStatus), default: TaskStatus.TO_DO })
  status: TaskStatus;

  @Prop({ enum: Object.values(TaskPriority), default: TaskPriority.MEDIUM })
  priority: TaskPriority;

  @Prop({ min: 0, max: 100, default: 0 })
  progress: number;

  @Prop({
    type: mongoose.Schema.Types.ObjectId,
    ref: User.name,
    required: true,
  })
  createdBy: Types.ObjectId;

  @Prop({
    type: [{ type: mongoose.Schema.Types.ObjectId, ref: User.name }],
    default: [],
  })
  participants: Types.ObjectId[];

  @Prop({ required: true })
  startDate: Date;

  @Prop({ required: true })
  endDate: Date;
}

export const TaskSchema = SchemaFactory.createForClass(Task);
