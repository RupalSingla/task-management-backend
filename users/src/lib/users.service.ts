import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { UserRepository } from '@task-management/data-access';
import { CreateUserDto, UpdateUserDto, UserResponseDto, UserRole } from '@task-management/models';

@Injectable()
export class UsersService {
  constructor(private userRepository: UserRepository) {}

  async create(createUserDto: CreateUserDto): Promise<UserResponseDto> {
    const user = await this.userRepository.create(createUserDto);
    return this.mapUserToResponse(user);
  }

  async findAll(page?: number, limit?: number) {
    const options = {
      page: page || 1,
      limit: Math.min(limit || 10, 100),
      skip: ((page || 1) - 1) * (limit || 10),
    };

    const result = await this.userRepository.findAll(options);
    
    return {
      ...result,
      data: result.data.map(user => this.mapUserToResponse(user)),
    };
  }

  async findOne(id: string): Promise<UserResponseDto> {
    const user = await this.userRepository.findById(id);
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return this.mapUserToResponse(user);
  }

  async update(
    id: string, 
    updateUserDto: UpdateUserDto, 
    currentUser: { id: string; role: UserRole }
  ): Promise<UserResponseDto> {
    // Check if user exists
    const existingUser = await this.userRepository.findById(id);
    if (!existingUser) {
      throw new NotFoundException('User not found');
    }

    // Check permissions: users can only update their own profile unless they're admin
    if (currentUser.role !== UserRole.ADMIN && currentUser.id !== id) {
      throw new ForbiddenException('You can only update your own profile');
    }

    // Prevent non-admin users from changing roles
    if (currentUser.role !== UserRole.ADMIN && updateUserDto.role) {
      throw new ForbiddenException('Only admins can change user roles');
    }

    const user = await this.userRepository.update(id, updateUserDto);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    return this.mapUserToResponse(user);
  }

  async remove(id: string, currentUser: { id: string; role: UserRole }): Promise<void> {
    // Check if user exists
    const existingUser = await this.userRepository.findById(id);
    if (!existingUser) {
      throw new NotFoundException('User not found');
    }

    // Check permissions: users can only delete their own profile unless they're admin
    if (currentUser.role !== UserRole.ADMIN && currentUser.id !== id) {
      throw new ForbiddenException('You can only delete your own profile');
    }

    // Prevent users from deleting their own account (for safety)
    if (currentUser.id === id) {
      throw new ForbiddenException('You cannot delete your own account');
    }

    const result = await this.userRepository.delete(id);
    if (!result) {
      throw new NotFoundException('User not found');
    }
  }

  async getProfile(userId: string): Promise<UserResponseDto> {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return this.mapUserToResponse(user);
  }

  private mapUserToResponse(user: any): UserResponseDto {
    return {
      id: user._id.toString(),
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }
}
