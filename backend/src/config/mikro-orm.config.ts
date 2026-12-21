import { defineConfig } from '@mikro-orm/sqlite';
import { ReflectMetadataProvider } from '@mikro-orm/decorators/legacy';
import { SeedManager } from '@mikro-orm/seeder';

export default defineConfig({
  // 資料庫檔案
  dbName: 'database.sqlite',

  // Entity位置
  entities: ['./dist/**/*.entity.js'],
  entitiesTs: ['./src/**/*.entity.ts'],

  // Entity Metadata設定
  metadataProvider: ReflectMetadataProvider,

  // 資料庫初始資料設定
  extensions: [SeedManager],
  seeder: {
    path: './dist/seeders',
    pathTs: './src/seeders',
  },

  // 顯示SQL執行紀錄
  debug: false,
});
