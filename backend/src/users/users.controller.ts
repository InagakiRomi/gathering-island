import {
  Body,
  Controller,
  Get,
  Patch,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiQuery,
  ApiOkResponse,
} from '@nestjs/swagger';
import { UsersService } from './users.service.js';
import { UserRole } from './enums/user-role.enum.js';
import { UserResponseDto } from './dto/user-response.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { PageQueryDto, PageResponseDto } from '../common/dto/pagination.dto.js';
import { ApiPaginatedResponse } from '../common/decorators/api-paginated-response.decorator.js';
import { AuthGuard } from '../common/guards/auth.guard.js';
import type { AuthenticatedRequest } from '../common/guards/auth.guard.js';
import { Roles, RolesGuard } from '../common/guards/roles.guard.js';

@ApiTags('users')
@ApiBearerAuth()
@UseGuards(AuthGuard)
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: '取得使用者清單（管理員）' })
  @ApiPaginatedResponse(UserResponseDto)
  getUsers(
    @Query() query: PageQueryDto,
  ): Promise<PageResponseDto<UserResponseDto>> {
    return this.usersService.getUsers(query);
  }

  @Get('detail')
  @ApiOperation({ summary: '查詢指定使用者資料' })
  @ApiOkResponse({ type: UserResponseDto })
  @ApiQuery({ name: 'id', type: Number, example: 1 })
  getUserById(
    @Query('id') id: number,
    @Req() req: AuthenticatedRequest,
  ): Promise<UserResponseDto> {
    return this.usersService.getUserById(id, req.user.id, req.user.role);
  }

  @Patch('me')
  @ApiOperation({ summary: '修改個人資料' })
  @ApiOkResponse({ type: UserResponseDto })
  updateMe(
    @Req() req: AuthenticatedRequest,
    @Body() dto: UpdateUserDto,
  ): Promise<UserResponseDto> {
    return this.usersService.updateMe(req.user.id, dto);
  }
}
