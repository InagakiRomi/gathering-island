import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiTags,
  ApiOkResponse,
  ApiCreatedResponse,
  ApiExtraModels,
} from '@nestjs/swagger';

import { GatheringsService } from './gatherings.service.js';
import { CreateGatheringDto } from './dto/create-gathering.dto.js';
import { UpdateGatheringDto } from './dto/update-gathering.dto.js';
import { GetGatheringsQueryDto } from './dto/get-gatherings-query.dto.js';
import { GatheringResponseDto } from './dto/gathering-response.dto.js';
import { PageResponseDto } from '../common/dto/pagination.dto.js';
import { AuthGuard } from '../common/guards/auth.guard.js';
import type { AuthenticatedRequest } from '../common/guards/auth.guard.js';
import { ApiPaginatedResponse } from '../common/decorators/api-paginated-response.decorator.js';

@ApiTags('gatherings')
@ApiBearerAuth()
@ApiExtraModels(PageResponseDto, GatheringResponseDto)
@UseGuards(AuthGuard)
@Controller('gatherings')
export class GatheringsController {
  constructor(private readonly gatheringsService: GatheringsService) {}

  @Get()
  @ApiOperation({ summary: '取得聚會清單' })
  @ApiPaginatedResponse(GatheringResponseDto)
  getGatherings(
    @Query() query: GetGatheringsQueryDto,
  ): Promise<PageResponseDto<GatheringResponseDto>> {
    return this.gatheringsService.getGatherings(query);
  }

  @Get(':id')
  @ApiOperation({ summary: '依ID取得聚會資料' })
  @ApiOkResponse({ type: GatheringResponseDto })
  getGatheringById(@Param('id') id: number): Promise<GatheringResponseDto> {
    return this.gatheringsService.getGatheringById(id);
  }

  @Post()
  @ApiOperation({ summary: '新增聚會' })
  @ApiCreatedResponse({ type: GatheringResponseDto })
  createGathering(
    @Body() dto: CreateGatheringDto,
    @Req() req: AuthenticatedRequest,
  ): Promise<GatheringResponseDto> {
    return this.gatheringsService.createGathering(dto, req.user.id);
  }

  @Patch(':id')
  @ApiOperation({ summary: '修改聚會' })
  @ApiOkResponse({ type: GatheringResponseDto })
  updateGathering(
    @Param('id') id: number,
    @Body() dto: UpdateGatheringDto,
    @Req() req: AuthenticatedRequest,
  ): Promise<GatheringResponseDto> {
    return this.gatheringsService.updateGathering(id, dto, req.user.id);
  }

  @Delete(':id')
  @ApiOperation({ summary: '封存聚會（軟刪除）' })
  @ApiOkResponse({ type: GatheringResponseDto })
  deleteGathering(
    @Param('id') id: number,
    @Req() req: AuthenticatedRequest,
  ): Promise<GatheringResponseDto> {
    return this.gatheringsService.deleteGathering(id, req.user.id);
  }
}
