import {
  Body,
  Controller,
  Delete,
  Get,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserService } from './services/user.service';
import {
  CreateUserDto,
  DeleteUserResponseDto,
  FindUserByEmailQueryDto,
  GetUsersQueryDto,
  UserResponseDto,
  UsersResponseDto,
  UpdateUserDto,
} from './dto/user.dto';
import { ApiUserResponses } from './user-responses.decorator';

@ApiTags('Users')
@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get()
  @ApiOperation({ summary: 'List users with pagination and optional filters' })
  @ApiUserResponses('list')
  async findAll(@Query() query: GetUsersQueryDto): Promise<UsersResponseDto> {
    const { users, total } = await this.userService.findAll(query);
    return {
      statusCode: HttpStatus.OK,
      success: true,
      message: 'Users retrieved successfully',
      data: users,
      pagination: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages: Math.ceil(total / query.limit),
      },
    };
  }

  @Get('by-email')
  @ApiOperation({ summary: 'Find a user by exact email' })
  @ApiUserResponses('get')
  async findByEmail(
    @Query() query: FindUserByEmailQueryDto,
  ): Promise<UserResponseDto> {
    const data = await this.userService.findByEmail(query.email);
    return {
      statusCode: HttpStatus.OK,
      success: true,
      message: 'User retrieved successfully',
      data,
    };
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a user by ID' })
  @ApiUserResponses('get')
  async findById(@Param('id') id: string): Promise<UserResponseDto> {
    const data = await this.userService.findById(id);
    return {
      statusCode: HttpStatus.OK,
      success: true,
      message: 'User retrieved successfully',
      data,
    };
  }

  @Post()
  @ApiOperation({ summary: 'Create a customer profile' })
  @ApiUserResponses('create')
  async create(@Body() dto: CreateUserDto): Promise<UserResponseDto> {
    const data = await this.userService.create(dto);
    return {
      statusCode: HttpStatus.CREATED,
      success: true,
      message: 'User created successfully',
      data,
    };
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a customer profile' })
  @ApiUserResponses('update')
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateUserDto,
  ): Promise<UserResponseDto> {
    const data = await this.userService.update(id, dto);
    return {
      statusCode: HttpStatus.OK,
      success: true,
      message: 'User updated successfully',
      data,
    };
  }

  @Delete(':id')
  @ApiOperation({
    summary: 'Delete a customer profile without changing transaction snapshots',
  })
  @ApiUserResponses('delete')
  async remove(@Param('id') id: string): Promise<DeleteUserResponseDto> {
    const { message } = await this.userService.remove(id);
    return {
      statusCode: HttpStatus.OK,
      success: true,
      message,
      data: null,
    };
  }
}
