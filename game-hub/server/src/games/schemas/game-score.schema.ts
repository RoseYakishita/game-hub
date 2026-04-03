import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type GameScoreDocument = GameScore & Document;

export enum GameType {
  SUDOKU = 'sudoku',
  SNAKE = 'snake',
  PACMAN = 'pacman',
  GAME2048 = '2048',
  MINESWEEPER = 'minesweeper',
}

@Schema({ timestamps: true })
export class GameScore {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  userId: Types.ObjectId;

  @Prop({ required: true, enum: GameType })
  gameName: GameType;

  @Prop({ required: true })
  score: number;
}

export const GameScoreSchema = SchemaFactory.createForClass(GameScore);
