import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiNoContentResponse,
  ApiQuery,
} from '@nestjs/swagger';
import { TagsService } from './tags.service.js';
import { CreateTagDto } from './dto/create-tag.dto.js';
import { TagResponseDto } from './dto/tag-response.dto.js';
import { PageQueryDto, PageResponseDto } from '../common/dto/pagination.dto.js';
import { UserRole } from '../users/enums/user-role.enum.js';
import { AuthGuard } from '../auth/guards/auth.guard.js';
import { Roles, RolesGuard } from '../auth/guards/roles.guard.js';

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
  getTags(
    @Query() query: PageQueryDto,
  ): Promise<PageResponseDto<TagResponseDto>> {
    return this.tagsService.getTags(query);
  }

  @Get('name')
  @ApiOperation({ summary: '依標籤名稱查詢ID' })
  @ApiQuery({ name: 'tagName', type: String, example: '桌遊' })
  getTagIdByName(
    @Query('tagName') tagName: string,
  ): Promise<{ tagId: number }> {
    return this.tagsService.getTagIdByName(tagName);
  }

  /** 取得既有標籤或新增標籤 */
  @Post()
  @ApiOperation({ summary: '取得既有標籤或新增標籤' })
  findOrCreateTag(@Body() dto: CreateTagDto): Promise<TagResponseDto> {
    return this.tagsService.findOrCreateTag(dto);
  }

  @Delete(':id')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: '刪除標籤（管理員）' })
  @ApiNoContentResponse()
  deleteTag(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.tagsService.deleteTag(id);
  }
}
