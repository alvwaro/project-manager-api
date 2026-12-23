import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Query, UpdateQuery } from 'mongoose';
import { UsersService } from '../users/users.service';
import { AddTaskParticipantsDto } from './dto/add-task-participants.dto';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskProgressDto } from './dto/update-task-progress.dto';
import { UpdateTaskStatusDto } from './dto/update-task-status.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { Task, TaskDocument } from './schemas/task.schema';

@Injectable()
export class TasksService {
  constructor(
    @InjectModel(Task.name) private readonly taskModel: Model<Task>,
    private readonly usersService: UsersService,
  ) {}

  async create(createTaskDto: CreateTaskDto): Promise<TaskDocument> {
    const { createdById, participantIds = [], ...taskFields } = createTaskDto;
    this.ensureDatesAreValid(taskFields.startDate, taskFields.endDate);
    await this.usersService.ensureUsersExist([createdById, ...participantIds]);
    const createdTask = await this.taskModel.create({
      ...taskFields,
      createdBy: createdById,
      participants: participantIds,
    });
    return await this.findById(createdTask._id.toString());
  }

  async findAll(): Promise<TaskDocument[]> {
    const tasksQuery = this.taskModel.find().sort({ createdAt: -1 });
    return await this.populateUsers(tasksQuery).exec();
  }

  async findById(taskId: string): Promise<TaskDocument> {
    return await this.populateUsers(this.taskModel.findById(taskId))
      .orFail(() => this.createTaskNotFoundException(taskId))
      .exec();
  }

  async update(
    taskId: string,
    updateTaskDto: UpdateTaskDto,
  ): Promise<TaskDocument> {
    const existingTask = await this.findTaskOrThrow(taskId);
    this.ensureDatesAreValid(
      updateTaskDto.startDate ?? existingTask.startDate,
      updateTaskDto.endDate ?? existingTask.endDate,
    );
    return await this.updateTaskOrThrow(taskId, updateTaskDto);
  }

  async remove(taskId: string): Promise<void> {
    await this.taskModel
      .findByIdAndDelete(taskId)
      .orFail(() => this.createTaskNotFoundException(taskId))
      .exec();
  }

  async updateStatus(
    taskId: string,
    updateTaskStatusDto: UpdateTaskStatusDto,
  ): Promise<TaskDocument> {
    return await this.updateTaskOrThrow(taskId, updateTaskStatusDto);
  }

  async updateProgress(
    taskId: string,
    updateTaskProgressDto: UpdateTaskProgressDto,
  ): Promise<TaskDocument> {
    return await this.updateTaskOrThrow(taskId, updateTaskProgressDto);
  }

  async addParticipants(
    taskId: string,
    addTaskParticipantsDto: AddTaskParticipantsDto,
  ): Promise<TaskDocument> {
    const { participantIds } = addTaskParticipantsDto;
    await this.usersService.ensureUsersExist(participantIds);
    return await this.updateTaskOrThrow(taskId, {
      $addToSet: { participants: { $each: participantIds } },
    });
  }

  private async findTaskOrThrow(taskId: string): Promise<TaskDocument> {
    return await this.taskModel
      .findById(taskId)
      .orFail(() => this.createTaskNotFoundException(taskId))
      .exec();
  }

  private async updateTaskOrThrow(
    taskId: string,
    taskUpdate: UpdateQuery<Task>,
  ): Promise<TaskDocument> {
    const updatedTaskQuery = this.taskModel.findByIdAndUpdate(
      taskId,
      taskUpdate,
      { runValidators: true, returnDocument: 'after' },
    );
    return await this.populateUsers(updatedTaskQuery)
      .orFail(() => this.createTaskNotFoundException(taskId))
      .exec();
  }

  private ensureDatesAreValid(
    startDate: string | Date,
    endDate: string | Date,
  ): void {
    const startTime = new Date(startDate).getTime();
    const endTime = new Date(endDate).getTime();
    if (Number.isNaN(startTime) || Number.isNaN(endTime)) {
      throw new BadRequestException(
        'startDate and endDate must be valid dates',
      );
    }
    if (endTime < startTime) {
      throw new BadRequestException('endDate must not be before startDate');
    }
  }

  private populateUsers<ResultType>(
    taskQuery: Query<ResultType, TaskDocument>,
  ): Query<ResultType, TaskDocument> {
    return taskQuery
      .populate('createdBy', 'name email photoUrl')
      .populate('participants', 'name email photoUrl');
  }

  private createTaskNotFoundException(taskId: string): NotFoundException {
    return new NotFoundException(`Task with id ${taskId} not found`);
  }
}
