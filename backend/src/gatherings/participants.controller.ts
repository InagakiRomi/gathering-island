import {
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ParticipantsService } from './participants.service.js';
import { GetGatheringsQueryDto } from './dto/get-gatherings-query.dto.js';
import { GatheringResponseDto } from './dto/gathering-response.dto.js';
import { ParticipantResponseDto } from './dto/participant-response.dto.js';
import { UserResponseDto } from '../users/dto/user-response.dto.js';
import { PageResponseDto } from '../common/dto/pagination.dto.js';
import { AuthGuard } from '../common/guards/auth.guard.js';
import type { AuthenticatedRequest } from '../common/guards/auth.guard.js';

@ApiTags('gatherings-participants')
@ApiBearerAuth()
@UseGuards(AuthGuard)
@Controller('gatherings-participants')
export class ParticipantsController {
  constructor(private readonly participantsService: ParticipantsService) {}

  @Get()
  @ApiOperation({ summary: '取得自己已報名的聚會清單' })
  getParticipatedGatherings(
    @Query() query: GetGatheringsQueryDto,
    @Req() req: AuthenticatedRequest,
  ): Promise<PageResponseDto<GatheringResponseDto>> {
    return this.participantsService.getParticipatedGatherings(
      query,
      req.user.id,
    );
  }

  @Get(':id')
  @ApiOperation({ summary: '取得聚會報名使用者清單' })
  getGatheringParticipants(
    @Param('id') id: number,
    @Req() req: AuthenticatedRequest,
  ): Promise<UserResponseDto[]> {
    return this.participantsService.getGatheringParticipants(
      id,
      req.user.id,
      req.user.role,
    );
  }

  @Post(':id/join')
  @ApiOperation({ summary: '報名聚會' })
  joinGathering(
    @Param('id') id: number,
    @Req() req: AuthenticatedRequest,
  ): Promise<ParticipantResponseDto> {
    return this.participantsService.joinGathering(id, req.user.id);
  }

  @Delete(':id/leave')
  @ApiOperation({ summary: '取消報名聚會' })
  leaveGathering(
    @Param('id') id: number,
    @Req() req: AuthenticatedRequest,
  ): Promise<void> {
    return this.participantsService.leaveGathering(id, req.user.id);
  }
}
