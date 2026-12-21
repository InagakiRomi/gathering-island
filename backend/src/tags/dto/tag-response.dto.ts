import { ApiProperty } from '@nestjs/swagger';

export class TagResponseDto {
  @ApiProperty()
  id!: number;

  @ApiProperty()
  tagName!: string;

  @ApiProperty()
  usageCount!: number;
}
