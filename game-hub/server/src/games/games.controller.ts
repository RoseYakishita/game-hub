import { Controller, Get, Post, Body, Param, UseGuards, Request } from '@nestjs/common';
import { GamesService } from './games.service';
import { AuthGuard } from '../auth/auth.guard';
import { GameType } from './schemas/game-score.schema';

@Controller('games')
export class GamesController {
  constructor(private readonly gamesService: GamesService) {}

  @UseGuards(AuthGuard)
  @Post('score')
  async saveScore(@Request() req, @Body() body: { gameName: GameType; score: number }) {
    return this.gamesService.saveScore(req.user.sub, body.gameName, body.score);
  }

  @Get('leaderboard/:gameName')
  async getLeaderboard(@Param('gameName') gameName: GameType) {
    return this.gamesService.getLeaderboard(gameName);
  }

  @UseGuards(AuthGuard)
  @Get('history')
  async getHistory(@Request() req) {
    return this.gamesService.getUserHistory(req.user.sub);
  }
}
