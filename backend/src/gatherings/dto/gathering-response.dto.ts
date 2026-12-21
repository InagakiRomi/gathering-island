import { ApiProperty } from '@nestjs/swagger';
import { GatheringStatus } from '../enums/gathering-status.enum.js';
import { GatheringType } from '../enums/gathering-type.enum.js';

export class GatheringResponseDto {
  @ApiProperty()
  id!: number;

  @ApiProperty()
  userId!: number;

  @ApiProperty()
  title!: string;

  @ApiProperty()
  description!: string;

  @ApiProperty()
  location!: string;

  @ApiProperty()
  participantNumbers!: number;

  @ApiProperty()
  currentParticipantCount!: number;

  @ApiProperty()
  price!: number;

  @ApiProperty({ enum: GatheringStatus })
  status!: GatheringStatus;

  @ApiProperty({ enum: GatheringType })
  type!: GatheringType;

  @ApiProperty()
  startTime!: Date;

  @ApiProperty()
  deadline!: Date;

  @ApiProperty({ type: [String] })
  tags!: string[];

  @ApiProperty()
  isArchived!: boolean;

  @ApiProperty()
  createdAt!: Date;

  @ApiProperty()
  updatedAt!: Date;
}
