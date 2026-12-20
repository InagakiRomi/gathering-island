import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, Matches, MaxLength } from 'class-validator';

export class LoginRequestDto {
  // 電子郵件
  @ApiProperty({ example: 'test@test.com' })
  @IsEmail()
  @MaxLength(254)
  email!: string;

  // 密碼
  @ApiProperty({ example: '123', writeOnly: true })
  @IsString()
  @Matches(/\S/)
  @MaxLength(64)
  password!: string;
}
