import { Module } from '@nestjs/common';
import { AnalyticsService } from './analytics.service';
import { AnalyticsController } from './analytics.controller';
import { TaskRepository, UserRepository } from '@task-management/data-access';

@Module({
  controllers: [AnalyticsController],
  providers: [AnalyticsService, TaskRepository, UserRepository],
  exports: [AnalyticsService],
})
export class AnalyticsModule {}
