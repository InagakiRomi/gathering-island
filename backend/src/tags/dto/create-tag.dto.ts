import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsString, ArrayNotEmpty } from 'class-validator';

export class CreateTagDto {
  @ApiProperty({
    description: '標籤名稱清單',
    type: [String],
    example: ['桌遊', '美食', '旅遊'],
  })
  @IsArray()
  @ArrayNotEmpty()
  @IsString({ each: true })
  tagNames!: string[];
}
