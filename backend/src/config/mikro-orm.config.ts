import { defineConfig } from '@mikro-orm/sqlite';
import { ReflectMetadataProvider } from '@mikro-orm/decorators/legacy';

export default defineConfig({
  // 資料庫檔案
  dbName: 'database.sqlite',

  // Entity位置
  entities: ['./dist/**/*.entity.js'],
  entitiesTs: ['./src/**/*.entity.ts'],

  // Entity Metadata設定
  metadataProvider: ReflectMetadataProvider,

  // 顯示SQL執行紀錄
  debug: true,
});
