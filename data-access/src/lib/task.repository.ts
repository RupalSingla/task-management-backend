import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Task, TaskQueryDto, TaskStatus } from '@task-management/models';
import { CreateTaskDto, UpdateTaskDto } from '@task-management/models';
import { PaginatedResponse } from '@task-management/models';

@Injectable()
export class TaskRepository {
  constructor(@InjectModel(Task.name) private taskModel: Model<Task>) {}

  async create(createTaskDto: CreateTaskDto, userId: string): Promise<Task> {
    const taskData = {
      ...createTaskDto,
      userId,
      status: TaskStatus.TODO,
    };
    const createdTask = new this.taskModel(taskData);
    return createdTask.save();
  }

  async findAll(queryDto: TaskQueryDto): Promise<PaginatedResponse<Task>> {
    const filter: any = {};

    // Apply filters
    if (queryDto.status) {
      filter.status = queryDto.status;
    }
    if (queryDto.priority) {
      filter.priority = queryDto.priority;
    }
    if (queryDto.userId) {
      filter.userId = queryDto.userId;
    }
    if (queryDto.search) {
      filter.$or = [
        { title: { $regex: queryDto.search, $options: 'i' } },
        { description: { $regex: queryDto.search, $options: 'i' } },
      ];
    }

    const page = queryDto.page || 1;
    const limit = Math.min(queryDto.limit || 10, 100);
    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      this.taskModel
        .find(filter)
        .populate('userId', 'firstName lastName email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .exec(),
      this.taskModel.countDocuments(filter).exec(),
    ]);

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findById(id: string): Promise<Task | null> {
    return this.taskModel.findById(id).populate('userId', 'firstName lastName email').exec();
  }

  async findByUserId(userId: string, queryDto?: TaskQueryDto): Promise<PaginatedResponse<Task>> {
    const filter: any = { userId };

    if (queryDto?.status) {
      filter.status = queryDto.status;
    }
    if (queryDto?.priority) {
      filter.priority = queryDto.priority;
    }
    if (queryDto?.search) {
      filter.$or = [
        { title: { $regex: queryDto.search, $options: 'i' } },
        { description: { $regex: queryDto.search, $options: 'i' } },
      ];
    }

    const page = queryDto?.page || 1;
    const limit = Math.min(queryDto?.limit || 10, 100);
    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      this.taskModel
        .find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .exec(),
      this.taskModel.countDocuments(filter).exec(),
    ]);

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async update(id: string, updateTaskDto: UpdateTaskDto): Promise<Task | null> {
    const updateData: any = { ...updateTaskDto };

    // If status is being updated to DONE, set completedAt
    if (updateTaskDto.status === TaskStatus.DONE) {
      updateData.completedAt = new Date();
    } else if (updateTaskDto.status && updateTaskDto.status !== TaskStatus.DONE) {
      updateData.completedAt = null;
    }

    return this.taskModel
      .findByIdAndUpdate(id, updateData, { new: true })
      .populate('userId', 'firstName lastName email')
      .exec();
  }

  async delete(id: string): Promise<Task | null> {
    return this.taskModel.findByIdAndDelete(id).exec();
  }

  async countByUserId(userId: string): Promise<number> {
    return this.taskModel.countDocuments({ userId }).exec();
  }

  async countByStatus(status: TaskStatus): Promise<number> {
    return this.taskModel.countDocuments({ status }).exec();
  }

  async getTaskStats(userId?: string): Promise<any> {
    const matchStage = userId ? { userId } : {};
    
    return this.taskModel.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ]).exec();
  }

  async getCompletionStats(userId?: string): Promise<any> {
    const matchStage = userId ? { userId, status: TaskStatus.DONE } : { status: TaskStatus.DONE };
    
    return this.taskModel.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: null,
          avgCompletionTime: {
            $avg: {
              $divide: [
                { $subtract: ['$completedAt', '$createdAt'] },
                1000 * 60 * 60, // Convert to hours
              ],
            },
          },
          totalCompleted: { $sum: 1 },
        },
      },
    ]).exec();
  }
}
