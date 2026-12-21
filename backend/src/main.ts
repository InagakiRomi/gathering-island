import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { setupCors } from './config/cors.config.js';
import { setupSwagger } from './config/swagger.config.js';
import { setupValidation } from './config/validation.config.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const logger = new Logger('Bootstrap');
  const port = process.env.PORT ?? 3000;

  // 設定CORS
  setupCors(app);

  // 設定全域參數驗證
  setupValidation(app);

  // 設定Swagger
  setupSwagger(app);

  // 啟動伺服器
  await app.listen(port, '0.0.0.0');

  // 顯示Swagger網址
  logger.log(`Swagger UI: http://localhost:${port}/api`);
}

bootstrap();
