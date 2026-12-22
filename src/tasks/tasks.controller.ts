import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { IsObjectIdPipe } from '@nestjs/mongoose';
import { AddTaskParticipantsDto } from './dto/add-task-participants.dto';
import { CreateTaskDto } from './dto/create-task.dto';
import { FindTasksQueryDto } from './dto/find-tasks-query.dto';
import { UpdateTaskProgressDto } from './dto/update-task-progress.dto';
import { UpdateTaskStatusDto } from './dto/update-task-status.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { TaskDocument } from './schemas/task.schema';
import { TasksService } from './tasks.service';

@Controller('tasks')
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Post()
  create(@Body() createTaskDto: CreateTaskDto): Promise<TaskDocument> {
    return this.tasksService.create(createTaskDto);
  }

  @Get()
  findAll(@Query() findTasksQuery: FindTasksQueryDto): Promise<TaskDocument[]> {
    return this.tasksService.findAll(findTasksQuery);
  }

  @Get(':id')
  findById(@Param('id', IsObjectIdPipe) taskId: string): Promise<TaskDocument> {
    return this.tasksService.findById(taskId);
  }

  @Patch(':id')
  update(
    @Param('id', IsObjectIdPipe) taskId: string,
    @Body() updateTaskDto: UpdateTaskDto,
  ): Promise<TaskDocument> {
    return this.tasksService.update(taskId, updateTaskDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', IsObjectIdPipe) taskId: string): Promise<void> {
    return this.tasksService.remove(taskId);
  }

  @Patch(':id/status')
  updateStatus(
    @Param('id', IsObjectIdPipe) taskId: string,
    @Body() updateTaskStatusDto: UpdateTaskStatusDto,
  ): Promise<TaskDocument> {
    return this.tasksService.updateStatus(taskId, updateTaskStatusDto);
  }

  @Patch(':id/progress')
  updateProgress(
    @Param('id', IsObjectIdPipe) taskId: string,
    @Body() updateTaskProgressDto: UpdateTaskProgressDto,
  ): Promise<TaskDocument> {
    return this.tasksService.updateProgress(taskId, updateTaskProgressDto);
  }

  @Post(':id/participants')
  @HttpCode(HttpStatus.OK)
  addParticipants(
    @Param('id', IsObjectIdPipe) taskId: string,
    @Body() addTaskParticipantsDto: AddTaskParticipantsDto,
  ): Promise<TaskDocument> {
    return this.tasksService.addParticipants(taskId, addTaskParticipantsDto);
  }

  @Delete(':id/participants/:userId')
  removeParticipant(
    @Param('id', IsObjectIdPipe) taskId: string,
    @Param('userId', IsObjectIdPipe) userId: string,
  ): Promise<TaskDocument> {
    return this.tasksService.removeParticipant(taskId, userId);
  }
}
