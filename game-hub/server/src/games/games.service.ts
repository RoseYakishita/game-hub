import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { GameScore, GameScoreDocument, GameType } from './schemas/game-score.schema';

@Injectable()
export class GamesService {
  constructor(@InjectModel(GameScore.name) private gameScoreModel: Model<GameScoreDocument>) {}

  async saveScore(userId: string, gameName: GameType, score: number): Promise<GameScore> {
    const newScore = new this.gameScoreModel({ userId, gameName, score });
    return newScore.save();
  }

  async getLeaderboard(gameName: GameType): Promise<any[]> {
    return this.gameScoreModel.aggregate([
      { $match: { gameName } },
      { $sort: { score: -1 } },
      {
        $group: {
          _id: { $toObjectId: '$userId' },
          score: { $max: '$score' },
          docId: { $first: '$_id' }
        }
      },
      { $sort: { score: -1 } },
      { $limit: 10 },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'user'
        }
      },
      { $unwind: { path: '$user', preserveNullAndEmptyArrays: true } },
      {
        $project: {
          _id: '$docId',
          score: 1,
          userId: {
            _id: { $ifNull: ['$user._id', '$_id'] },
            username: { $ifNull: ['$user.username', 'Unknown User'] }
          }
        }
      }
    ]).exec();
  }

  async getUserHistory(userId: string): Promise<GameScore[]> {
    return this.gameScoreModel
      .find({ userId })
      .sort({ createdAt: -1 })
      .exec();
  }
}
