import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../../database/entities/user.entity';
import { IS_PUBLIC, SessionRole } from '../decorators/auth.decorators';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private jwt: JwtService,
    @InjectRepository(User) private users: Repository<User>,
  ) {}

  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC, [
      ctx.getHandler(),
      ctx.getClass(),
    ]);
    const req = ctx.switchToHttp().getRequest();
    const header: string | undefined = req.headers.authorization;
    const token = header?.startsWith('Bearer ') ? header.slice(7) : undefined;

    if (!token) {
      if (isPublic) return true;
      throw new UnauthorizedException('Please sign in.');
    }
    let payload: { sub: number; session: SessionRole };
    try {
      payload = await this.jwt.verifyAsync(token);
    } catch {
      if (isPublic) return true; // an expired token never blocks a public page
      throw new UnauthorizedException(
        'Your session expired. Please sign in again.',
      );
    }

    const user = await this.users.findOne({
      where: { id: payload.sub },
      relations: { officer_entity: true },
    });
    if (!user || !user.is_active)
      throw new UnauthorizedException('This account is not active.');
    if (payload.session === 'OFFICER' && user.role !== 'OFFICER') {
      throw new UnauthorizedException(
        'Officer access was removed. Please sign in again.',
      );
    }
    req.user = {
      id: user.id,
      session: payload.session,
      student_id: user.student_id,
      full_name: user.full_name,
      officer_entity_id: user.officer_entity_id,
      entity_code: user.officer_entity?.code ?? null,
    };
    return true;
  }
}
