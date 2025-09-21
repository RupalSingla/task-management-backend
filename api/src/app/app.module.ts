import { Module, ValidationPipe } from '@nestjs/common';
import { APP_PIPE, APP_FILTER, APP_INTERCEPTOR } from '@nestjs/core';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { DatabaseModule } from '@task-management/data-access';
import { AuthModule } from '@task-management/auth';
import { UsersModule } from '@task-management/users';
import { TasksModule } from '@task-management/tasks';
import { AnalyticsModule } from '@task-management/analytics';
import { GlobalExceptionFilter, ValidationPipe as CustomValidationPipe, ResponseInterceptor } from '@task-management/utils';

@Module({
  imports: [
    DatabaseModule,
    AuthModule,
    UsersModule,
    TasksModule,
    AnalyticsModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_PIPE,
      useClass: CustomValidationPipe,
    },
    {
      provide: APP_FILTER,
      useClass: GlobalExceptionFilter,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: ResponseInterceptor,
    },
  ],
})
export class AppModule {}
