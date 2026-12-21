import { ValidationPipe } from '@nestjs/common';
import type { INestApplication } from '@nestjs/common';

export function setupValidation(app: INestApplication): void {
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // 過濾未定義驗證規則的欄位
      forbidNonWhitelisted: true, // 收到不允許的欄位時回傳400錯誤
      transform: true, // 自動轉換請求資料類型
    }),
  );
}
