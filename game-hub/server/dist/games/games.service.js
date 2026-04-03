"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.GamesService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const game_score_schema_1 = require("./schemas/game-score.schema");
let GamesService = class GamesService {
    gameScoreModel;
    constructor(gameScoreModel) {
        this.gameScoreModel = gameScoreModel;
    }
    async saveScore(userId, gameName, score) {
        const newScore = new this.gameScoreModel({ userId, gameName, score });
        return newScore.save();
    }
    async getLeaderboard(gameName) {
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
    async getUserHistory(userId) {
        return this.gameScoreModel
            .find({ userId })
            .sort({ createdAt: -1 })
            .exec();
    }
};
exports.GamesService = GamesService;
exports.GamesService = GamesService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(game_score_schema_1.GameScore.name)),
    __metadata("design:paramtypes", [mongoose_2.Model])
], GamesService);
//# sourceMappingURL=games.service.js.map