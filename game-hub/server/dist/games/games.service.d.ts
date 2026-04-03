import { Model } from 'mongoose';
import { GameScore, GameScoreDocument, GameType } from './schemas/game-score.schema';
export declare class GamesService {
    private gameScoreModel;
    constructor(gameScoreModel: Model<GameScoreDocument>);
    saveScore(userId: string, gameName: GameType, score: number): Promise<GameScore>;
    getLeaderboard(gameName: GameType): Promise<any[]>;
    getUserHistory(userId: string): Promise<GameScore[]>;
}
