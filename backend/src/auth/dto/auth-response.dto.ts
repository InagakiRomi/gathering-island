import { ApiProperty } from '@nestjs/swagger';
import { UserResponseDto } from '../../users/dto/user-response.dto.js';

export class AuthResponseDto extends UserResponseDto {
  @ApiProperty({ type: String, nullable: true })
  accessToken!: string | null;

  @ApiProperty({ type: String, nullable: true })
  refreshToken!: string | null;
}
