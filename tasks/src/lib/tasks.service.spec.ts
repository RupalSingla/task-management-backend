import { Test, TestingModule } from '@nestjs/testing';
import { TasksService } from './tasks.service';
import { TaskRepository } from '@task-management/data-access';
import { NotFoundException, ForbiddenException } from '@nestjs/common';
import { TaskStatus, UserRole } from '@task-management/models';

describe('TasksService', () => {
  let service: TasksService;
  let taskRepository: jest.Mocked<TaskRepository>;

  beforeEach(async () => {
    const mockTaskRepository = {
      create: jest.fn(),
      findAll: jest.fn(),
      findById: jest.fn(),
      findByUserId: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      getTaskStats: jest.fn(),
      getCompletionStats: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TasksService,
        {
          provide: TaskRepository,
          useValue: mockTaskRepository,
        },
      ],
    }).compile();

    service = module.get<TasksService>(TasksService);
    taskRepository = module.get(TaskRepository);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a task successfully', async () => {
      const createTaskDto = {
        title: 'Test Task',
        description: 'Test Description',
      };
      const userId = 'user123';
      const task = {
        _id: 'task123',
        title: createTaskDto.title,
        description: createTaskDto.description,
        status: TaskStatus.TODO,
        priority: 'medium',
        userId,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      taskRepository.create.mockResolvedValue(task as any);

      const result = await service.create(createTaskDto, userId);

      expect(taskRepository.create).toHaveBeenCalledWith(createTaskDto, userId);
      expect(result).toMatchObject({
        id: task._id,
        title: task.title,
        description: task.description,
        status: task.status,
        userId,
      });
    });
  });

  describe('findOne', () => {
    it('should return task if user is admin', async () => {
      const taskId = 'task123';
      const currentUser = { id: 'admin123', role: UserRole.ADMIN };
      const task = {
        _id: taskId,
        title: 'Test Task',
        userId: 'user123',
      };

      taskRepository.findById.mockResolvedValue(task as any);

      const result = await service.findOne(taskId, currentUser);

      expect(result).toMatchObject({
        id: taskId,
        title: task.title,
      });
    });

    it('should return task if user owns it', async () => {
      const taskId = 'task123';
      const userId = 'user123';
      const currentUser = { id: userId, role: UserRole.USER };
      const task = {
        _id: taskId,
        title: 'Test Task',
        userId,
      };

      taskRepository.findById.mockResolvedValue(task as any);

      const result = await service.findOne(taskId, currentUser);

      expect(result).toMatchObject({
        id: taskId,
        title: task.title,
      });
    });

    it('should throw NotFoundException if task not found', async () => {
      const taskId = 'task123';
      const currentUser = { id: 'user123', role: UserRole.USER };

      taskRepository.findById.mockResolvedValue(null);

      await expect(service.findOne(taskId, currentUser)).rejects.toThrow(NotFoundException);
    });

    it('should throw ForbiddenException if user tries to access other user task', async () => {
      const taskId = 'task123';
      const currentUser = { id: 'user123', role: UserRole.USER };
      const task = {
        _id: taskId,
        title: 'Test Task',
        userId: 'otheruser123',
      };

      taskRepository.findById.mockResolvedValue(task as any);

      await expect(service.findOne(taskId, currentUser)).rejects.toThrow(ForbiddenException);
    });
  });

  describe('update', () => {
    it('should update task if user is admin', async () => {
      const taskId = 'task123';
      const updateTaskDto = { title: 'Updated Task' };
      const currentUser = { id: 'admin123', role: UserRole.ADMIN };
      const existingTask = {
        _id: taskId,
        title: 'Original Task',
        userId: 'user123',
      };
      const updatedTask = {
        _id: taskId,
        title: updateTaskDto.title,
        userId: 'user123',
      };

      taskRepository.findById.mockResolvedValue(existingTask as any);
      taskRepository.update.mockResolvedValue(updatedTask as any);

      const result = await service.update(taskId, updateTaskDto, currentUser);

      expect(taskRepository.update).toHaveBeenCalledWith(taskId, updateTaskDto);
      expect(result).toMatchObject({
        id: taskId,
        title: updateTaskDto.title,
      });
    });

    it('should throw ForbiddenException if user tries to update other user task', async () => {
      const taskId = 'task123';
      const updateTaskDto = { title: 'Updated Task' };
      const currentUser = { id: 'user123', role: UserRole.USER };
      const existingTask = {
        _id: taskId,
        title: 'Original Task',
        userId: 'otheruser123',
      };

      taskRepository.findById.mockResolvedValue(existingTask as any);

      await expect(service.update(taskId, updateTaskDto, currentUser)).rejects.toThrow(ForbiddenException);
    });
  });

  describe('remove', () => {
    it('should delete task if user is admin', async () => {
      const taskId = 'task123';
      const currentUser = { id: 'admin123', role: UserRole.ADMIN };
      const existingTask = {
        _id: taskId,
        title: 'Test Task',
        userId: 'user123',
      };

      taskRepository.findById.mockResolvedValue(existingTask as any);
      taskRepository.delete.mockResolvedValue(existingTask as any);

      await service.remove(taskId, currentUser);

      expect(taskRepository.delete).toHaveBeenCalledWith(taskId);
    });

    it('should throw ForbiddenException if user tries to delete other user task', async () => {
      const taskId = 'task123';
      const currentUser = { id: 'user123', role: UserRole.USER };
      const existingTask = {
        _id: taskId,
        title: 'Test Task',
        userId: 'otheruser123',
      };

      taskRepository.findById.mockResolvedValue(existingTask as any);

      await expect(service.remove(taskId, currentUser)).rejects.toThrow(ForbiddenException);
    });
  });
});
