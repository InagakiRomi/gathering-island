import { Body, Controller, Post, HttpCode, HttpStatus } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBody,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiNoContentResponse,
} from '@nestjs/swagger';

import { AuthService } from './auth.service.js';
import { RegisterRequestDto } from './dto/register-request.dto.js';
import { LoginRequestDto } from './dto/login-request.dto.js';
import { AuthResponseDto } from './dto/auth-response.dto.js';
import { RefreshTokenRequestDto } from './dto/refresh-token-request.dto.js';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  @ApiOperation({ summary: '註冊' })
  @ApiCreatedResponse({ type: AuthResponseDto })
  register(@Body() dto: RegisterRequestDto): Promise<AuthResponseDto> {
    return this.authService.register(dto);
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '登入' })
  @ApiOkResponse({ type: AuthResponseDto })
  @ApiBody({
    type: LoginRequestDto,
    examples: {
      user: {
        summary: '一般會員',
        value: {
          email: 'romi@test.com',
          password: '123',
        },
      },
      admin: {
        summary: '系統管理員',
        value: {
          email: 'admin@test.com',
          password: '123',
        },
      },
    },
  })
  login(@Body() dto: LoginRequestDto): Promise<AuthResponseDto> {
    return this.authService.login(dto);
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '更新Token' })
  @ApiOkResponse({ type: AuthResponseDto })
  refresh(@Body() dto: RefreshTokenRequestDto): Promise<AuthResponseDto> {
    return this.authService.refresh(dto.refreshToken);
  }

  @Post('logout')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: '登出' })
  @ApiNoContentResponse()
  logout(@Body() dto: RefreshTokenRequestDto): Promise<void> {
    return this.authService.logout(dto.refreshToken);
  }
}
