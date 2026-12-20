import { ApiProperty } from '@nestjs/swagger';
import { UserResponseDto } from '../../users/dto/user-response.dto.js';

export class AuthResponseDto extends UserResponseDto {
  // JWT Token
  @ApiProperty({ type: String, nullable: true })
  token!: string | null;
}
