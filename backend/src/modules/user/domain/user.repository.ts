import { User } from './user.entity';

export type CreateUserData = Omit<User, 'createdAt' | 'updatedAt'>;
export type UpdateUserData = Partial<
  Pick<User, 'fullName' | 'email' | 'phoneNumber' | 'legalId' | 'legalIdType'>
>;

export interface UserPagination {
  page: number;
  limit: number;
  email?: string;
  fullName?: string;
}

export interface PaginatedUsers {
  users: User[];
  total: number;
}

export interface UserRepository {
  findAll(query: UserPagination): Promise<PaginatedUsers>;
  findById(id: string): Promise<User | null>;
  findByEmail(email: string): Promise<User | null>;
  create(data: CreateUserData): Promise<User>;
  update(id: string, data: UpdateUserData): Promise<User>;
  delete(id: string): Promise<User>;
}
