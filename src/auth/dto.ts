import {
  IsIn,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
  ValidateIf,
} from 'class-validator';

export class LoginDto {
  @IsIn(['STUDENT', 'OFFICER']) login_type: 'STUDENT' | 'OFFICER';
  @IsString() @MaxLength(10) login_id: string;
  @IsString() @MinLength(1) @MaxLength(100) password: string;
  @ValidateIf((o) => o.login_type === 'OFFICER')
  @Matches(/^[A-Z]{2,10}$/)
  entity?: string;
}

export class RegisterDto {
  @Matches(/^[0-9]{4}-[0-9]{5}$/, {
    message: 'Student ID must look like 2023-00123.',
  })
  student_id: string;
  @IsString() @MinLength(2) @MaxLength(150) full_name: string;
  @Matches(/^[^@\s]+@csu\.edu\.ph$/i, {
    message: 'Use your @csu.edu.ph email.',
  })
  email: string;
  @IsString() @MinLength(8) @MaxLength(100) password: string;
  @Matches(/^[A-Z]{2,10}$/) college: string;
  @IsOptional() @Matches(/^[A-Z0-9]{1,20}$/) department?: string;
  @IsOptional()
  @Matches(/^\+639[0-9]{9}$/, { message: 'Use the format +639XXXXXXXXX.' })
  phone_number?: string;
}

export class VerifyEmailDto {
  @IsString() @MinLength(64) @MaxLength(64) token: string;
}
