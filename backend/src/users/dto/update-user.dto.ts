import { PartialType, PickType } from '@nestjs/swagger';
import { RegisterRequestDto } from '../../auth/dto/register-request.dto.js';

// 指定允許修改的欄位，且皆為非必填
export class UpdateUserDto extends PartialType(
  PickType(RegisterRequestDto, ['displayName'] as const),
  { skipNullProperties: false },
) {}
