import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
  Request,
} from '@nestjs/common';
import { TasksService } from './tasks.service';
import { CreateTaskDto, UpdateTaskDto, TaskQueryDto } from '@task-management/models';
import { JwtAuthGuard } from '@task-management/auth';

@Controller('tasks')
@UseGuards(JwtAuthGuard)
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Post()
  create(@Body() createTaskDto: CreateTaskDto, @Request() req) {
    return this.tasksService.create(createTaskDto, req.user.id);
  }

  @Get()
  findAll(@Query() queryDto: TaskQueryDto, @Request() req) {
    return this.tasksService.findAll(queryDto, req.user);
  }

  @Get('stats')
  getTaskStats(@Query('userId') userId: string, @Request() req) {
    return this.tasksService.getTaskStats(userId, req.user);
  }

  @Get('completion-stats')
  getCompletionStats(@Query('userId') userId: string, @Request() req) {
    return this.tasksService.getCompletionStats(userId, req.user);
  }

  @Get('user/:userId')
  findByUserId(
    @Param('userId') userId: string,
    @Query() queryDto: TaskQueryDto,
    @Request() req,
  ) {
    return this.tasksService.findByUserId(userId, queryDto, req.user);
  }

  @Get(':id')
  findOne(@Param('id') id: string, @Request() req) {
    return this.tasksService.findOne(id, req.user);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateTaskDto: UpdateTaskDto,
    @Request() req,
  ) {
    return this.tasksService.update(id, updateTaskDto, req.user);
  }

  @Delete(':id')
  remove(@Param('id') id: string, @Request() req) {
    return this.tasksService.remove(id, req.user);
  }
}
