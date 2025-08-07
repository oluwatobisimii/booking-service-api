import { IsEnum } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { UserRole } from '../../../common/enums';

export class AssignRoleDto {
  @ApiPropertyOptional({
    description: 'New role to assign to the user',
    enum: UserRole,
  })
  @IsEnum(UserRole)
  role: UserRole;
}
