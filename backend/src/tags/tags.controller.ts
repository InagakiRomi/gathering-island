import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiNoContentResponse,
  ApiCreatedResponse,
} from '@nestjs/swagger';
import { TagsService } from './tags.service.js';
import { CreateTagDto } from './dto/create-tag.dto.js';
import { TagResponseDto } from './dto/tag-response.dto.js';
import { PageQueryDto, PageResponseDto } from '../common/dto/pagination.dto.js';
import { ApiPaginatedResponse } from '../common/decorators/api-paginated-response.decorator.js';
import { UserRole } from '../users/enums/user-role.enum.js';
import { AuthGuard } from '../common/guards/auth.guard.js';
import { Roles, RolesGuard } from '../common/guards/roles.guard.js';

@ApiTags('tags')
@ApiBearerAuth()
@UseGuards(AuthGuard)
@Controller('tags')
export class TagsController {
  constructor(private readonly tagsService: TagsService) {}

  @Get()
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: '取得標籤清單（管理員）' })
  @ApiPaginatedResponse(TagResponseDto)
  getTags(
    @Query() query: PageQueryDto,
  ): Promise<PageResponseDto<TagResponseDto>> {
    return this.tagsService.getTags(query);
  }

  @Post()
  @ApiOperation({ summary: '批次取得既有標籤或新增標籤' })
  @ApiCreatedResponse({ type: TagResponseDto, isArray: true })
  findOrCreateTags(@Body() dto: CreateTagDto): Promise<TagResponseDto[]> {
    return this.tagsService.createTagsWithUsageCount(dto.tagNames);
  }

  @Delete(':id')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: '刪除標籤（管理員）' })
  @ApiNoContentResponse()
  deleteTag(@Param('id') id: number): Promise<void> {
    return this.tagsService.deleteTag(id);
  }
}
