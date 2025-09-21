import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User } from '@task-management/models';
import { CreateUserDto, UpdateUserDto } from '@task-management/models';
import { PaginationOptions, PaginatedResponse } from '@task-management/models';

@Injectable()
export class UserRepository {
  constructor(@InjectModel(User.name) private userModel: Model<User>) {}

  async create(createUserDto: CreateUserDto): Promise<User> {
    const createdUser = new this.userModel(createUserDto);
    return createdUser.save();
  }

  async findAll(options?: PaginationOptions): Promise<PaginatedResponse<User>> {
    const query = this.userModel.find();
    
    if (options) {
      const skip = options.skip || 0;
      const limit = options.limit || 10;
      
      const [data, total] = await Promise.all([
        query.skip(skip).limit(limit).exec(),
        this.userModel.countDocuments().exec(),
      ]);

      return {
        data,
        total,
        page: options.page || 1,
        limit,
        totalPages: Math.ceil(total / limit),
      };
    }

    const data = await query.exec();
    return {
      data,
      total: data.length,
      page: 1,
      limit: data.length,
      totalPages: 1,
    };
  }

  async findById(id: string): Promise<User | null> {
    return this.userModel.findById(id).exec();
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.userModel.findOne({ email: email.toLowerCase() }).exec();
  }

  async update(id: string, updateUserDto: UpdateUserDto): Promise<User | null> {
    return this.userModel
      .findByIdAndUpdate(id, updateUserDto, { new: true })
      .exec();
  }

  async delete(id: string): Promise<User | null> {
    return this.userModel.findByIdAndDelete(id).exec();
  }

  async count(): Promise<number> {
    return this.userModel.countDocuments().exec();
  }

  async exists(email: string): Promise<boolean> {
    const count = await this.userModel.countDocuments({ 
      email: email.toLowerCase() 
    }).exec();
    return count > 0;
  }
}
