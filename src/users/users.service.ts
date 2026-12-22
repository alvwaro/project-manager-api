import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { User, UserDocument } from './schemas/user.schema';

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<User>,
  ) {}

  async create(createUserDto: CreateUserDto): Promise<UserDocument> {
    await this.ensureEmailIsAvailable(createUserDto.email);
    return await this.userModel.create(createUserDto);
  }

  async findAll(): Promise<UserDocument[]> {
    return await this.userModel.find().sort({ name: 1 }).exec();
  }

  async findById(userId: string): Promise<UserDocument> {
    return await this.userModel
      .findById(userId)
      .orFail(() => this.createUserNotFoundException(userId))
      .exec();
  }

  async update(
    userId: string,
    updateUserDto: UpdateUserDto,
  ): Promise<UserDocument> {
    await this.findById(userId);
    if (updateUserDto.email !== undefined) {
      await this.ensureEmailIsAvailable(updateUserDto.email, userId);
    }
    return await this.userModel
      .findByIdAndUpdate(userId, updateUserDto, {
        runValidators: true,
        returnDocument: 'after',
      })
      .orFail(() => this.createUserNotFoundException(userId))
      .exec();
  }

  async ensureUsersExist(userIds: string[]): Promise<void> {
    const missingUserIds = await this.findMissingUserIds(userIds);
    if (missingUserIds.length > 0) {
      throw new NotFoundException(
        `Users not found: ${missingUserIds.join(', ')}`,
      );
    }
  }

  private async ensureEmailIsAvailable(
    email: string,
    userIdToIgnore?: string,
  ): Promise<void> {
    const emailFilter = userIdToIgnore
      ? { email, _id: { $ne: userIdToIgnore } }
      : { email };
    const userWithSameEmail = await this.userModel.exists(emailFilter).exec();
    if (userWithSameEmail) {
      throw new ConflictException(`Email ${email} is already in use`);
    }
  }

  private async findMissingUserIds(userIds: string[]): Promise<string[]> {
    const uniqueUserIds = [...new Set(userIds)];
    const existingUsers = await this.userModel
      .find({ _id: { $in: uniqueUserIds } })
      .select('_id')
      .exec();
    const existingUserIds = existingUsers.map((existingUser) =>
      existingUser._id.toString(),
    );
    return uniqueUserIds.filter((userId) => !existingUserIds.includes(userId));
  }

  private createUserNotFoundException(userId: string): NotFoundException {
    return new NotFoundException(`User with id ${userId} not found`);
  }
}
