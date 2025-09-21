import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { TaskRepository } from '@task-management/data-access';
import { CreateTaskDto, UpdateTaskDto, TaskQueryDto, TaskResponseDto, UserRole } from '@task-management/models';

@Injectable()
export class TasksService {
  constructor(private taskRepository: TaskRepository) {}

  async create(createTaskDto: CreateTaskDto, userId: string): Promise<TaskResponseDto> {
    const task = await this.taskRepository.create(createTaskDto, userId);
    return this.mapTaskToResponse(task);
  }

  async findAll(
    queryDto: TaskQueryDto,
    currentUser: { id: string; role: UserRole }
  ) {
    // If user is not admin, they can only see their own tasks
    if (currentUser.role !== UserRole.ADMIN) {
      queryDto.userId = currentUser.id;
    }

    const result = await this.taskRepository.findAll(queryDto);
    
    return {
      ...result,
      data: result.data.map(task => this.mapTaskToResponse(task)),
    };
  }

  async findOne(id: string, currentUser: { id: string; role: UserRole }): Promise<TaskResponseDto> {
    const task = await this.taskRepository.findById(id);
    if (!task) {
      throw new NotFoundException('Task not found');
    }

    // Check permissions: users can only view their own tasks unless they're admin
    if (currentUser.role !== UserRole.ADMIN && task.userId.toString() !== currentUser.id) {
      throw new ForbiddenException('You can only view your own tasks');
    }

    return this.mapTaskToResponse(task);
  }

  async update(
    id: string,
    updateTaskDto: UpdateTaskDto,
    currentUser: { id: string; role: UserRole }
  ): Promise<TaskResponseDto> {
    // Check if task exists and get current data
    const existingTask = await this.taskRepository.findById(id);
    if (!existingTask) {
      throw new NotFoundException('Task not found');
    }

    // Check permissions: users can only update their own tasks unless they're admin
    if (currentUser.role !== UserRole.ADMIN && existingTask.userId.toString() !== currentUser.id) {
      throw new ForbiddenException('You can only update your own tasks');
    }

    const task = await this.taskRepository.update(id, updateTaskDto);
    if (!task) {
      throw new NotFoundException('Task not found');
    }

    return this.mapTaskToResponse(task);
  }

  async remove(id: string, currentUser: { id: string; role: UserRole }): Promise<void> {
    // Check if task exists and get current data
    const existingTask = await this.taskRepository.findById(id);
    if (!existingTask) {
      throw new NotFoundException('Task not found');
    }

    // Check permissions: users can only delete their own tasks unless they're admin
    if (currentUser.role !== UserRole.ADMIN && existingTask.userId.toString() !== currentUser.id) {
      throw new ForbiddenException('You can only delete your own tasks');
    }

    const result = await this.taskRepository.delete(id);
    if (!result) {
      throw new NotFoundException('Task not found');
    }
  }

  async findByUserId(userId: string, queryDto?: TaskQueryDto, currentUser?: { id: string; role: UserRole }) {
    // Check permissions: users can only view their own tasks unless they're admin
    if (currentUser && currentUser.role !== UserRole.ADMIN && currentUser.id !== userId) {
      throw new ForbiddenException('You can only view your own tasks');
    }

    const result = await this.taskRepository.findByUserId(userId, queryDto);
    
    return {
      ...result,
      data: result.data.map(task => this.mapTaskToResponse(task)),
    };
  }

  async getTaskStats(userId?: string, currentUser?: { id: string; role: UserRole }) {
    // Check permissions: non-admin users can only see their own stats
    if (currentUser && currentUser.role !== UserRole.ADMIN && currentUser.id !== userId) {
      throw new ForbiddenException('You can only view your own task statistics');
    }

    return this.taskRepository.getTaskStats(userId);
  }

  async getCompletionStats(userId?: string, currentUser?: { id: string; role: UserRole }) {
    // Check permissions: non-admin users can only see their own stats
    if (currentUser && currentUser.role !== UserRole.ADMIN && currentUser.id !== userId) {
      throw new ForbiddenException('You can only view your own completion statistics');
    }

    return this.taskRepository.getCompletionStats(userId);
  }

  private mapTaskToResponse(task: any): TaskResponseDto {
    return {
      id: task._id.toString(),
      title: task.title,
      description: task.description,
      status: task.status,
      priority: task.priority,
      userId: task.userId.toString(),
      dueDate: task.dueDate,
      createdAt: task.createdAt,
      updatedAt: task.updatedAt,
      completedAt: task.completedAt,
    };
  }
}
