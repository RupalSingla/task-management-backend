import { IsOptional, IsDateString } from 'class-validator';

export class AnalyticsQueryDto {
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @IsOptional()
  @IsDateString()
  endDate?: string;
}

export class TaskStatsDto {
  totalTasks: number;
  completedTasks: number;
  inProgressTasks: number;
  todoTasks: number;
  averageCompletionTime: number; // in hours
  completionRate: number; // percentage
}

export class UserTaskCountDto {
  userId: string;
  userEmail: string;
  userName: string;
  totalTasks: number;
  completedTasks: number;
  inProgressTasks: number;
  todoTasks: number;
}

export class TaskAnalyticsResponseDto {
  overall: TaskStatsDto;
  byUser: UserTaskCountDto[];
  byStatus: {
    [key: string]: number;
  };
  byPriority: {
    [key: string]: number;
  };
}
