import { Body, Controller, Get, Patch } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsOptional, Matches } from 'class-validator';
import { Repository } from 'typeorm';
import { CurrentUser } from '../common/decorators/auth.decorators';
import type { AuthUser } from '../common/decorators/auth.decorators';
import { User } from '../database/entities/user.entity';

class UpdateMeDto {
  @IsOptional()
  @Matches(/^\+639[0-9]{9}$/, { message: 'Use the format +639XXXXXXXXX.' })
  phone_number?: string;
}

@Controller('users')
export class UsersController {
  constructor(@InjectRepository(User) private users: Repository<User>) {}

  @Get('me')
  async me(@CurrentUser() me: AuthUser) {
    const u = await this.users.findOneOrFail({
      where: { id: me.id },
      relations: { college: true },
    });
    return {
      id: u.id,
      student_id: u.student_id,
      full_name: u.full_name,
      email: u.email,
      phone_number: u.phone_number,
      college: u.college.code,
      role: me.session,
      officer_entity: me.entity_code,
    };
  }

  @Patch('me')
  async update(@CurrentUser() me: AuthUser, @Body() dto: UpdateMeDto) {
    await this.users.update(me.id, { phone_number: dto.phone_number ?? null });
    return this.me(me);
  }
}
