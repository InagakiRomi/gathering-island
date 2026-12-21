import { Catch, HttpException, HttpStatus, Logger } from '@nestjs/common';
import type { ArgumentsHost, ExceptionFilter } from '@nestjs/common';
import type { Request, Response } from 'express';
import { STATUS_CODES } from 'node:http';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const context = host.switchToHttp();
    const request = context.getRequest<Request>();
    const response = context.getResponse<Response>();

    // 取得HTTP狀態碼
    const statusCode =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    // 取得錯誤訊息
    const exceptionResponse =
      exception instanceof HttpException
        ? exception.getResponse()
        : 'Internal server error';

    const message =
      typeof exceptionResponse === 'string'
        ? exceptionResponse
        : 'message' in exceptionResponse
          ? exceptionResponse.message
          : STATUS_CODES[statusCode];

    // 記錄伺服器錯誤
    if (statusCode >= 500) {
      this.logger.error(exception);
    }

    // 統一錯誤回傳格式
    response.status(statusCode).json({
      timestamp: new Date().toISOString(),
      statusCode,
      error: STATUS_CODES[statusCode] ?? 'Unknown Error',
      message: statusCode >= 500 ? 'Internal server error' : message,
      path: request.path,
    });
  }
}
