import { applyDecorators, HttpStatus } from '@nestjs/common';
import { ApiResponse } from '@nestjs/swagger';
import {
  UserResponseDto,
  UsersResponseDto,
  DeleteUserResponseDto,
} from './dto/user.dto';

export function ApiUserResponses(
  type: 'create' | 'get' | 'list' | 'update' | 'delete',
) {
  const success =
    type === 'create'
      ? ApiResponse({ status: HttpStatus.CREATED, type: UserResponseDto })
      : type === 'list'
        ? ApiResponse({ status: HttpStatus.OK, type: UsersResponseDto })
        : type === 'delete'
          ? ApiResponse({ status: HttpStatus.OK, type: DeleteUserResponseDto })
          : ApiResponse({ status: HttpStatus.OK, type: UserResponseDto });

  return applyDecorators(
    success,
    ApiResponse({
      status: HttpStatus.BAD_REQUEST,
      description: 'Invalid user data or query parameters',
    }),
    ApiResponse({
      status: HttpStatus.NOT_FOUND,
      description: 'User not found',
    }),
    ApiResponse({
      status: HttpStatus.CONFLICT,
      description: 'A user with this email already exists',
    }),
  );
}
