import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { createHash, randomBytes } from 'crypto';
import { User } from '../database/entities/user.entity';
import { College } from '../database/entities/college.entity';
import { Department } from '../database/entities/department.entity';
import { LoginDto, RegisterDto } from './dto';

const sha256 = (s: string) => createHash('sha256').update(s).digest('hex');

@Injectable()
export class AuthService {
  constructor(
    private jwt: JwtService,
    @InjectRepository(User) private users: Repository<User>,
    @InjectRepository(College) private colleges: Repository<College>,
    @InjectRepository(Department) private departments: Repository<Department>,
  ) {}

  async login(dto: LoginDto) {
    const user = await this.users
      .createQueryBuilder('u')
      .addSelect('u.password_hash')
      .leftJoinAndSelect('u.officer_entity', 'e')
      .where(
        dto.login_type === 'STUDENT'
          ? 'u.student_id = :id'
          : 'u.officer_code = :id',
        { id: dto.login_id },
      )
      .getOne();

    if (
      !user ||
      !user.is_active ||
      !(await bcrypt.compare(dto.password, user.password_hash))
    ) {
      throw new UnauthorizedException('Invalid ID or password.'); // same message for every failure
    }
    if (!user.email_verified_at)
      throw new ForbiddenException(
        'Please verify your email before signing in.',
      );
    if (
      dto.login_type === 'OFFICER' &&
      dto.entity !== user.officer_entity?.code
    ) {
      throw new ForbiddenException(
        'This account is not an officer of that entity.',
      );
    }

    const session = dto.login_type === 'OFFICER' ? 'OFFICER' : 'BUYER';
    return {
      access_token: await this.jwt.signAsync({ sub: user.id, session }),
      token_type: 'Bearer',
      expires_in: Number(process.env.JWT_EXPIRES_IN ?? 3600),
      user: {
        id: user.id,
        student_id: user.student_id,
        full_name: user.full_name,
        role: session,
        officer_entity:
          session === 'OFFICER' ? user.officer_entity?.code : null,
      },
    };
  }

  async register(dto: RegisterDto) {
    const college = await this.colleges.findOne({
      where: { code: dto.college, entity_type: 'COLLEGE' },
    });
    if (!college) throw new BadRequestException('Unknown college.');
    let department_id: number | null = null;
    if (dto.department) {
      const dept = await this.departments.findOne({
        where: { college_id: college.id, code: dto.department },
      });
      if (!dept)
        throw new BadRequestException(
          'That department is not in your college.',
        );
      department_id = dept.id;
    }
    const token = randomBytes(32).toString('hex'); // 64 hex characters
    await this.users.insert({
      student_id: dto.student_id,
      full_name: dto.full_name.trim(),
      email: dto.email.toLowerCase(),
      phone_number: dto.phone_number ?? null,
      password_hash: await bcrypt.hash(dto.password, 12),
      role: 'BUYER',
      college_id: college.id,
      department_id,
      email_verification_token_hash: sha256(token),
      email_verification_expires_at: new Date(Date.now() + 24 * 3600 * 1000),
    });
    const link = `${(process.env.FRONTEND_ORIGIN ?? '').split(',')[0]}/verify-email?token=${token}`;
    console.log(`[DEV] Verification link for ${dto.email}: ${link}`); // replace with a real email before launch
    return { message: 'Account created. Check your email to verify it.' };
  }

  async verifyEmail(token: string) {
    const user = await this.users
      .createQueryBuilder('u')
      .where(
        'u.email_verification_token_hash = :h AND u.email_verification_expires_at > now()',
        { h: sha256(token) },
      )
      .getOne();
    if (!user)
      throw new BadRequestException('This link is invalid or has expired.');
    await this.users.update(user.id, {
      email_verified_at: new Date(),
      email_verification_token_hash: null,
      email_verification_expires_at: null,
    });
    return { message: 'Email verified. You can now sign in.' };
  }
}
