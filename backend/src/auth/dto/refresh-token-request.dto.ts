import { ApiProperty } from '@nestjs/swagger';
import { IsJWT } from 'class-validator';

export class RefreshTokenRequestDto {
  @ApiProperty({ description: 'Refresh Token' })
  @IsJWT({ message: 'Refresh Token格式不正確' })
  refreshToken!: string;
}
