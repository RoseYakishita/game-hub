import { UsersService } from './users.service';
export declare class UsersController {
    private readonly usersService;
    constructor(usersService: UsersService);
    getProfile(req: any): Promise<{
        id: import("mongoose").Types.ObjectId;
        username: string;
        email: string;
        favoriteGames: string[];
    }>;
    toggleFavorite(req: any, body: {
        gameName: string;
    }): Promise<{
        favoriteGames: string[];
    }>;
}
