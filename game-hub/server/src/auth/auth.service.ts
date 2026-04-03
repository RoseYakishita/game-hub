import { Injectable, UnauthorizedException, BadRequestException, InternalServerErrorException } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService
  ) {}

  async signIn(username: string, pass: string): Promise<any> {
    const user = await this.usersService.findOneByUsername(username) as any;
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }
    const isMatch = await bcrypt.compare(pass, user.passwordHash);
    if (!isMatch) {
      throw new UnauthorizedException('Invalid credentials');
    }
    const payload = { sub: user._id, username: user.username };
    return {
      access_token: await this.jwtService.signAsync(payload),
      user: {
        id: user._id,
        username: user.username,
        email: user.email
      }
    };
  }

  async register(username: string, email: string, pass: string): Promise<any> {
    const existingUser = await this.usersService.findOneByUsername(username) as any;
    if (existingUser) {
      throw new BadRequestException('Username already taken');
    }

    const existingEmail = await this.usersService.findOneByEmail(email) as any;
    if (existingEmail) {
      throw new BadRequestException('Email already taken');
    }

    try {
      const salt = await bcrypt.genSalt(10);
      const passwordHash = await bcrypt.hash(pass, salt);
      
      const user = await this.usersService.create({ username, email, passwordHash }) as any;
      
      const payload = { sub: user._id, username: user.username };
      return {
        access_token: await this.jwtService.signAsync(payload),
        user: {
          id: user._id,
          username: user.username,
          email: user.email
        }
      };
    } catch (error: any) {
      throw new InternalServerErrorException(error.message || 'Lỗi khi tạo tài khoản trong Database');
    }
  }
}
