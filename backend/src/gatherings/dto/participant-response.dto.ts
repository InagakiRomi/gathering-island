import { ApiProperty } from '@nestjs/swagger';

export class ParticipantResponseDto {
  @ApiProperty()
  id!: number;

  @ApiProperty()
  gatheringId!: number;

  @ApiProperty()
  userId!: number;

  @ApiProperty()
  joinedAt!: Date;
}
