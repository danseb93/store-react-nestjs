import {
  ConflictException,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { Prisma } from '@prisma/client';
import type {
  UpdateUserData,
  UserRepository,
  UserPagination,
} from '../domain/user.repository';
import { CreateUserDto, UpdateUserDto } from '../dto/user.dto';

function isRecordNotFoundError(error: unknown): boolean {
  return error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === 'P2025';
}

@Injectable()
export class UserService {
  private readonly logger = new Logger(UserService.name);

  constructor(
    @Inject('UserRepository')
    private readonly userRepository: UserRepository,
  ) {}

  findAll(query: UserPagination) {
    this.logger.log('Getting users');
    return this.userRepository.findAll({
      ...query,
      email: query.email?.trim().toLowerCase(),
    });
  }

  async findById(id: string) {
    this.logger.log(`Getting user with id: ${id}`);
    const user = await this.userRepository.findById(id);
    if (!user) throw new NotFoundException(`User ${id} was not found`);
    return user;
  }

  async findByEmail(email: string) {
    const user = await this.userRepository.findByEmail(email.toLowerCase());
    if (!user) throw new NotFoundException('User with this email was not found');
    return user;
  }

  create(dto: CreateUserDto) {
    this.logger.log(`Creating user with email: ${dto.email}`);
    return this.userRepository.create({
      id: randomUUID(),
      fullName: dto.fullName.trim(),
      email: dto.email.trim().toLowerCase(),
      phoneNumber: dto.phoneNumber.trim(),
      legalId: dto.legalId.trim(),
      legalIdType: dto.legalIdType,
    });
  }

  async update(id: string, dto: UpdateUserDto) {
    await this.findById(id);
    try {
      return await this.userRepository.update(id, this.normalize(dto));
    } catch (error: unknown) {
      if (isRecordNotFoundError(error)) {
        throw new NotFoundException(`User ${id} was not found`);
      }
      throw error;
    }
  }

  async remove(id: string) {
    await this.findById(id);
    try {
      await this.userRepository.delete(id);
      return { message: 'User deleted successfully' };
    } catch (error: unknown) {
      if (isRecordNotFoundError(error)) {
        throw new ConflictException('User could not be deleted');
      }
      throw error;
    }
  }

  private normalize(dto: UpdateUserDto): UpdateUserData {
    return {
      ...(dto.fullName !== undefined ? { fullName: dto.fullName.trim() } : {}),
      ...(dto.email !== undefined ? { email: dto.email.trim().toLowerCase() } : {}),
      ...(dto.phoneNumber !== undefined
        ? { phoneNumber: dto.phoneNumber.trim() }
        : {}),
      ...(dto.legalId !== undefined ? { legalId: dto.legalId.trim() } : {}),
      ...(dto.legalIdType !== undefined ? { legalIdType: dto.legalIdType } : {}),
    };
  }
}
