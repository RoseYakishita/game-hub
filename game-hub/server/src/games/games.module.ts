import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { GamesController } from './games.controller';
import { GamesService } from './games.service';
import { GameScore, GameScoreSchema } from './schemas/game-score.schema';

@Module({
  imports: [MongooseModule.forFeature([{ name: GameScore.name, schema: GameScoreSchema }])],
  controllers: [GamesController],
  providers: [GamesService],
})
export class GamesModule {}
