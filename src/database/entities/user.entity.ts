import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { College } from './college.entity';
export type Role = 'BUYER' | 'OFFICER';
@Entity('users')
export class User {
  @PrimaryGeneratedColumn() id: number;
  @Column() student_id: string;
  @Column() full_name: string;
  @Column() email: string;
  @Column({ type: 'varchar', nullable: true }) phone_number: string | null;
  @Column({ select: false }) password_hash: string; // never loaded unless asked for
  @Column() role: Role;
  @Column() college_id: number;
  @ManyToOne(() => College) @JoinColumn({ name: 'college_id' }) college: College;
  @Column({ type: 'int', nullable: true }) department_id: number | null;
  @Column({ type: 'varchar', nullable: true }) officer_code: string | null;
  @Column({ type: 'int', nullable: true }) officer_entity_id: number | null;
  @ManyToOne(() => College) @JoinColumn({ name: 'officer_entity_id' }) officer_entity: College | null;
  @Column() is_active: boolean;
  @Column({ type: 'timestamptz', nullable: true }) email_verified_at: Date | null;
  @Column({ type: 'text', nullable: true, select: false }) email_verification_token_hash: string | null;
  @Column({ type: 'timestamptz', nullable: true }) email_verification_expires_at: Date | null;
  @CreateDateColumn({ type: 'timestamptz' }) created_at: Date;
}
