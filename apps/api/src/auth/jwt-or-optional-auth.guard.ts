import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../entities/user.entity';

/** When AUTH_DISABLED=true, requests without a token use the demo user. */
@Injectable()
export class JwtOrOptionalAuthGuard implements CanActivate {
  private demoUserPromise: Promise<User | null> | null = null;

  constructor(
    private config: ConfigService,
    private jwtService: JwtService,
    @InjectRepository(User) private usersRepo: Repository<User>,
  ) {}

  private authDisabled(): boolean {
    return this.config.get<string>('AUTH_DISABLED') === 'true';
  }

  private async getDemoUser(): Promise<User> {
    if (!this.demoUserPromise) {
      this.demoUserPromise = (async () => {
        const email = this.config.get<string>('DEMO_EMAIL') ?? 'demo@aios.local';
        let user = await this.usersRepo.findOne({ where: { email } });
        if (!user) {
          throw new UnauthorizedException(
            `Demo user ${email} not found. Restart the API so it can create the demo account.`,
          );
        }
        return user;
      })();
    }
    const user = await this.demoUserPromise;
    if (!user) throw new UnauthorizedException('Demo user not available');
    return user;
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest();
    const auth = req.headers.authorization as string | undefined;

    if (auth?.startsWith('Bearer ')) {
      try {
        const token = auth.slice(7);
        const payload = this.jwtService.verify<{ sub: string; email: string }>(token, {
          secret: this.config.get<string>('JWT_SECRET') ?? 'dev-secret',
        });
        const user = await this.usersRepo.findOne({ where: { id: payload.sub } });
        if (!user) throw new UnauthorizedException();
        req.user = { id: user.id, email: user.email, name: user.name };
        return true;
      } catch {
        if (!this.authDisabled()) throw new UnauthorizedException('Invalid or expired token');
      }
    }

    if (this.authDisabled()) {
      const demo = await this.getDemoUser();
      req.user = { id: demo.id, email: demo.email, name: demo.name };
      return true;
    }

    throw new UnauthorizedException('Authentication required');
  }
}
