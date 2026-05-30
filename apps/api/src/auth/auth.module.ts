import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwtStrategy } from './jwt.strategy';
import { JwtOrOptionalAuthGuard } from './jwt-or-optional-auth.guard';
import { User } from '../entities/user.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([User]),
    PassportModule,
    JwtModule.register({
      secret: process.env.JWT_SECRET ?? 'dev-secret',
      signOptions: { expiresIn: (process.env.JWT_EXPIRES_IN ?? '15m') as `${number}m` },
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy, JwtOrOptionalAuthGuard],
  exports: [
    AuthService,
    JwtOrOptionalAuthGuard,
    JwtModule,
    TypeOrmModule.forFeature([User]),
  ],
})
export class AuthModule {}
