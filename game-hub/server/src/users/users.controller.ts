import { Controller, Post, Get, Body, UseGuards, Request, NotFoundException } from '@nestjs/common';
import { UsersService } from './users.service';
import { AuthGuard } from '../auth/auth.guard';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @UseGuards(AuthGuard)
  @Get('me')
  async getProfile(@Request() req) {
    const user = await this.usersService.findById(req.user.sub);
    if (!user) throw new NotFoundException('User not found');
    return {
      id: user._id,
      username: user.username,
      email: user.email,
      favoriteGames: user.favoriteGames || []
    };
  }

  @UseGuards(AuthGuard)
  @Post('favorites')
  async toggleFavorite(@Request() req, @Body() body: { gameName: string }) {
    const favorites = await this.usersService.toggleFavorite(req.user.sub, body.gameName);
    return { favoriteGames: favorites };
  }
}
