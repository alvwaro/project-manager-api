import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Query, QueryFilter } from 'mongoose';
import { UsersService } from '../users/users.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { FindTasksQueryDto } from './dto/find-tasks-query.dto';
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
    this.ensureEndDateIsNotBeforeStartDate(
      taskFields.startDate,
      taskFields.endDate,
    );
    await this.usersService.ensureUsersExist([createdById, ...participantIds]);
    const createdTask = await this.taskModel.create({
      ...taskFields,
      createdBy: createdById,
      participants: participantIds,
    });
    return await this.findById(createdTask._id.toString());
  }

  async findAll(findTasksQuery: FindTasksQueryDto): Promise<TaskDocument[]> {
    const tasksQuery = this.taskModel
      .find(this.buildTasksFilter(findTasksQuery))
      .sort({ createdAt: -1 });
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
    this.ensureEndDateIsNotBeforeStartDate(
      updateTaskDto.startDate ?? existingTask.startDate,
      updateTaskDto.endDate ?? existingTask.endDate,
    );
    const updatedTaskQuery = this.taskModel.findByIdAndUpdate(
      taskId,
      updateTaskDto,
      { runValidators: true, returnDocument: 'after' },
    );
    return await this.populateUsers(updatedTaskQuery)
      .orFail(() => this.createTaskNotFoundException(taskId))
      .exec();
  }

  async remove(taskId: string): Promise<void> {
    await this.taskModel
      .findByIdAndDelete(taskId)
      .orFail(() => this.createTaskNotFoundException(taskId))
      .exec();
  }

  private async findTaskOrThrow(taskId: string): Promise<TaskDocument> {
    return await this.taskModel
      .findById(taskId)
      .orFail(() => this.createTaskNotFoundException(taskId))
      .exec();
  }

  private ensureEndDateIsNotBeforeStartDate(
    startDate: string | Date,
    endDate: string | Date,
  ): void {
    if (new Date(endDate) < new Date(startDate)) {
      throw new BadRequestException('endDate must not be before startDate');
    }
  }

  private buildTasksFilter(
    findTasksQuery: FindTasksQueryDto,
  ): QueryFilter<Task> {
    const tasksFilter: QueryFilter<Task> = {};
    if (findTasksQuery.status) {
      tasksFilter.status = findTasksQuery.status;
    }
    if (findTasksQuery.priority) {
      tasksFilter.priority = findTasksQuery.priority;
    }
    return tasksFilter;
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
