import { ApiProperty } from '@nestjs/swagger';
import {
  IsEmail,
  IsString,
  Matches,
  MinLength,
  MaxLength,
} from 'class-validator';

export class RegisterRequestDto {
  // 電子郵件
  @ApiProperty({ example: 'test@test.com' })
  @IsEmail()
  @MaxLength(254)
  email!: string;

  // 使用者名稱
  @ApiProperty({ example: 'test' })
  @IsString()
  @Matches(/\S/)
  @MaxLength(32)
  displayName!: string;

  // 密碼
  @ApiProperty({ example: '123', writeOnly: true })
  @IsString()
  @Matches(/\S/)
  @MaxLength(64)
  password!: string;
}
