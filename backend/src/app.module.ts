import { Module } from '@nestjs/common';
import { HealthModule } from './modules/health/health.module';
import { TasksModule } from './modules/tasks/tasks.module';

@Module({
  imports: [TasksModule, HealthModule],
})
export class AppModule {}
