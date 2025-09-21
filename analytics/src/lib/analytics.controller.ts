import { Controller, Get, Query, UseGuards, Request } from '@nestjs/common';
import { AnalyticsService } from './analytics.service';
import { AnalyticsQueryDto } from '@task-management/models';
import { JwtAuthGuard, RolesGuard } from '@task-management/auth';
import { Roles, UserRole } from '@task-management/models';

@Controller('analytics')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get('tasks')
  getTaskAnalytics(@Query() queryDto: AnalyticsQueryDto, @Request() req) {
    return this.analyticsService.getTaskAnalytics(queryDto, req.user);
  }
}
