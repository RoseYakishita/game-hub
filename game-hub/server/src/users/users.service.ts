import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from './schemas/user.schema';

@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private userModel: Model<UserDocument>) {}

  async create(userDto: any): Promise<User> {
    const createdUser = new this.userModel(userDto);
    return createdUser.save();
  }

  async findOneByUsername(username: string): Promise<User | null> {
    return this.userModel.findOne({ username }).exec();
  }

  async findOneByEmail(email: string): Promise<User | null> {
    return this.userModel.findOne({ email }).exec();
  }

  async findById(userId: string): Promise<UserDocument | null> {
    return this.userModel.findById(userId).exec();
  }

  async toggleFavorite(userId: string, gameName: string): Promise<string[]> {
    const user = await this.userModel.findById(userId);
    if (!user) throw new Error('User not found');
    
    // Ensure array exists
    if (!user.favoriteGames) {
      user.favoriteGames = [];
    }

    const index = user.favoriteGames.indexOf(gameName);
    if (index > -1) {
      user.favoriteGames.splice(index, 1);
    } else {
      user.favoriteGames.push(gameName);
    }
    
    await user.save();
    return user.favoriteGames;
  }
}
