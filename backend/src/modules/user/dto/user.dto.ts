import {
  ApiProperty,
  ApiPropertyOptional,
  PartialType,
  PickType,
} from '@nestjs/swagger';
import {
  IsEmail,
  IsIn,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';
import {
  PaginationDto,
  ResponseWrapperDto,
  ResponseWrapperWithPaginationDto,
} from '../../../common';
import { USER_EXAMPLES } from './user.examples';

export const LEGAL_ID_TYPES = ['CC', 'CE', 'NIT', 'TI', 'PP'] as const;

export class CreateUserDto {
  @ApiProperty({ example: USER_EXAMPLES.fullName, maxLength: 120 })
  @IsString()
  @Matches(/\S/, { message: 'Full name cannot be blank' })
  @MinLength(2)
  @MaxLength(120)
  fullName: string;

  @ApiProperty({ example: USER_EXAMPLES.email, maxLength: 254 })
  @IsEmail()
  @MaxLength(254)
  email: string;

  @ApiProperty({ example: USER_EXAMPLES.phoneNumber, maxLength: 30 })
  @IsString()
  @Matches(/^\+?\d[\d\s()-]{5,28}$/)
  @MinLength(7)
  @MaxLength(30)
  phoneNumber: string;

  @ApiProperty({ example: USER_EXAMPLES.legalId, maxLength: 30 })
  @IsString()
  @Matches(/^[a-zA-Z0-9.-]{3,30}$/)
  legalId: string;

  @ApiProperty({
    example: USER_EXAMPLES.legalIdType,
    enum: LEGAL_ID_TYPES,
  })
  @IsIn(LEGAL_ID_TYPES)
  legalIdType: (typeof LEGAL_ID_TYPES)[number];
}

export class UpdateUserDto extends PartialType(CreateUserDto) {}

export class GetUsersQueryDto extends PickType(PaginationDto, [
  'page',
  'limit',
] as const) {
  @ApiPropertyOptional({ example: USER_EXAMPLES.email, maxLength: 254 })
  @IsOptional()
  @IsEmail()
  @MaxLength(254)
  email?: string;

  @ApiPropertyOptional({ example: USER_EXAMPLES.fullName, maxLength: 120 })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  fullName?: string;
}

export class FindUserByEmailQueryDto {
  @ApiProperty({ example: USER_EXAMPLES.email })
  @IsEmail()
  @MaxLength(254)
  email: string;
}

export class UserDto {
  @ApiProperty({ example: USER_EXAMPLES.id })
  id: string;

  @ApiProperty({ example: USER_EXAMPLES.fullName })
  fullName: string;

  @ApiProperty({ example: USER_EXAMPLES.email })
  email: string;

  @ApiProperty({ example: USER_EXAMPLES.phoneNumber })
  phoneNumber: string;

  @ApiProperty({ example: USER_EXAMPLES.legalId })
  legalId: string;

  @ApiProperty({ example: USER_EXAMPLES.legalIdType, enum: LEGAL_ID_TYPES })
  legalIdType: (typeof LEGAL_ID_TYPES)[number];

  @ApiProperty({ type: String, format: 'date-time' })
  createdAt: Date;

  @ApiProperty({ type: String, format: 'date-time' })
  updatedAt: Date;
}

export class UserResponseDto extends ResponseWrapperDto<UserDto> {
  @ApiProperty({ type: UserDto })
  declare data: UserDto;
}

export class UsersResponseDto extends ResponseWrapperWithPaginationDto<
  UserDto[]
> {
  @ApiProperty({ type: [UserDto] })
  declare data: UserDto[];
}

export class DeleteUserResponseDto extends ResponseWrapperDto<null> {
  @ApiProperty({ example: null, nullable: true })
  declare data: null;
}
