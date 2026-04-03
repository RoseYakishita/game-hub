import { GamesService } from './games.service';
import { GameType } from './schemas/game-score.schema';
export declare class GamesController {
    private readonly gamesService;
    constructor(gamesService: GamesService);
    saveScore(req: any, body: {
        gameName: GameType;
        score: number;
    }): Promise<import("./schemas/game-score.schema").GameScore>;
    getLeaderboard(gameName: GameType): Promise<any[]>;
    getHistory(req: any): Promise<import("./schemas/game-score.schema").GameScore[]>;
}
