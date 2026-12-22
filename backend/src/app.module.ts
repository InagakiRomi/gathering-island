import { Module, OnApplicationBootstrap } from '@nestjs/common';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import { UsersModule } from './users/users.module.js';
import { AuthModule } from './auth/auth.module.js';
import { GatheringsModule } from './gatherings/gatherings.module.js';
import { TagsModule } from './tags/tags.module.js';
import { ConfigModule } from '@nestjs/config';
import { HealthModule } from './health/health.module.js';
import { APP_FILTER } from '@nestjs/core';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter.js';
import config from './config/mikro-orm.config.js';
import { MikroORM } from '@mikro-orm/core';
import { AdminSeeder } from './seeders/admin.seeder.js';
import { DatabaseSeeder } from './seeders/database.seeder.js';
import { GatheringsService } from './gatherings/gatherings.service.js';

@Module({
  imports: [
    MikroOrmModule.forRoot(config),
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    UsersModule,
    AuthModule,
    GatheringsModule,
    TagsModule,
    HealthModule,
  ],
  providers: [
    {
      provide: APP_FILTER,
      useClass: AllExceptionsFilter,
    },
  ],
})
export class AppModule implements OnApplicationBootstrap {
  constructor(
    private readonly orm: MikroORM,
    private readonly gatheringsService: GatheringsService,
  ) {}

  /** 應用程式啟動時建立初始資料 */
  async onApplicationBootstrap(): Promise<void> {
    // 更新資料庫結構
    await this.orm.schema.update({ safe: true });

    // 建立初始資料
    await this.orm.seeder.seed(DatabaseSeeder);
    await this.orm.seeder.seed(AdminSeeder);

    // 更新聚會狀態
    await this.gatheringsService.updateGatheringStatuses();
  }
}
