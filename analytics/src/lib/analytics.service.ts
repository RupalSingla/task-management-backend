import { Injectable, ForbiddenException } from '@nestjs/common';
import { TaskRepository, UserRepository } from '@task-management/data-access';
import { 
  AnalyticsQueryDto, 
  TaskAnalyticsResponseDto, 
  TaskStatsDto, 
  UserTaskCountDto,
  TaskStatus,
  UserRole 
} from '@task-management/models';

@Injectable()
export class AnalyticsService {
  constructor(
    private taskRepository: TaskRepository,
    private userRepository: UserRepository,
  ) {}

  async getTaskAnalytics(
    queryDto: AnalyticsQueryDto,
    currentUser: { id: string; role: UserRole }
  ): Promise<TaskAnalyticsResponseDto> {
    // Only admins can access analytics
    if (currentUser.role !== UserRole.ADMIN) {
      throw new ForbiddenException('Only admins can access analytics');
    }

    const overall = await this.getOverallTaskStats(queryDto);
    const byUser = await this.getTaskStatsByUser(queryDto);
    const byStatus = await this.getTaskStatsByStatus(queryDto);
    const byPriority = await this.getTaskStatsByPriority(queryDto);

    return {
      overall,
      byUser,
      byStatus,
      byPriority,
    };
  }

  private async getOverallTaskStats(queryDto: AnalyticsQueryDto): Promise<TaskStatsDto> {
    const [todoCount, inProgressCount, doneCount] = await Promise.all([
      this.taskRepository.countByStatus(TaskStatus.TODO),
      this.taskRepository.countByStatus(TaskStatus.IN_PROGRESS),
      this.taskRepository.countByStatus(TaskStatus.DONE),
    ]);

    const totalTasks = todoCount + inProgressCount + doneCount;
    const completionRate = totalTasks > 0 ? (doneCount / totalTasks) * 100 : 0;

    // Get average completion time for completed tasks
    const completionStats = await this.taskRepository.getCompletionStats();
    const averageCompletionTime = completionStats[0]?.avgCompletionTime || 0;

    return {
      totalTasks,
      completedTasks: doneCount,
      inProgressTasks: inProgressCount,
      todoTasks: todoCount,
      averageCompletionTime: Math.round(averageCompletionTime * 100) / 100, // Round to 2 decimal places
      completionRate: Math.round(completionRate * 100) / 100, // Round to 2 decimal places
    };
  }

  private async getTaskStatsByUser(queryDto: AnalyticsQueryDto): Promise<UserTaskCountDto[]> {
    // This would require a more complex aggregation query
    // For now, we'll get all users and their task counts
    const users = await this.userRepository.findAll({ page: 1, limit: 1000 });
    
    const userStats: UserTaskCountDto[] = [];
    
    for (const user of users.data) {
      const userTasks = await this.taskRepository.findByUserId(user._id.toString());
      
      const stats = {
        userId: user._id.toString(),
        userEmail: user.email,
        userName: `${user.firstName} ${user.lastName}`,
        totalTasks: userTasks.total,
        completedTasks: userTasks.data.filter(task => task.status === TaskStatus.DONE).length,
        inProgressTasks: userTasks.data.filter(task => task.status === TaskStatus.IN_PROGRESS).length,
        todoTasks: userTasks.data.filter(task => task.status === TaskStatus.TODO).length,
      };
      
      userStats.push(stats);
    }

    return userStats.sort((a, b) => b.totalTasks - a.totalTasks);
  }

  private async getTaskStatsByStatus(queryDto: AnalyticsQueryDto): Promise<{ [key: string]: number }> {
    const [todoCount, inProgressCount, doneCount] = await Promise.all([
      this.taskRepository.countByStatus(TaskStatus.TODO),
      this.taskRepository.countByStatus(TaskStatus.IN_PROGRESS),
      this.taskRepository.countByStatus(TaskStatus.DONE),
    ]);

    return {
      [TaskStatus.TODO]: todoCount,
      [TaskStatus.IN_PROGRESS]: inProgressCount,
      [TaskStatus.DONE]: doneCount,
    };
  }

  private async getTaskStatsByPriority(queryDto: AnalyticsQueryDto): Promise<{ [key: string]: number }> {
    // This would require adding priority aggregation to the repository
    // For now, we'll return a placeholder
    return {
      low: 0,
      medium: 0,
      high: 0,
      urgent: 0,
    };
  }
}
