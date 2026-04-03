import { Model } from 'mongoose';
import { User, UserDocument } from './schemas/user.schema';
export declare class UsersService {
    private userModel;
    constructor(userModel: Model<UserDocument>);
    create(userDto: any): Promise<User>;
    findOneByUsername(username: string): Promise<User | null>;
    findOneByEmail(email: string): Promise<User | null>;
    findById(userId: string): Promise<UserDocument | null>;
    toggleFavorite(userId: string, gameName: string): Promise<string[]>;
}
