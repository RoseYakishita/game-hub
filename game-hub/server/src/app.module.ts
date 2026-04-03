import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { GamesModule } from './games/games.module';

@Module({
  imports: [
    MongooseModule.forRoot(process.env.MONGO_URI || 'mongodb://admin:SecretPass123!@127.0.0.1:27018/gamehub?authSource=admin'),
    UsersModule, 
    AuthModule, 
    GamesModule
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule { }
