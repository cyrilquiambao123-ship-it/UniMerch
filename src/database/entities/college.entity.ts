import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';
@Entity('colleges')
export class College {
  @PrimaryGeneratedColumn() id: number;
  @Column() code: string;
  @Column() name: string;
  @Column() entity_type: 'COLLEGE' | 'UNIVERSITY_ORG';
  @Column() pickup_office: string;
  @Column() pickup_hours: string;
  @Column() is_active: boolean;
  @CreateDateColumn({ type: 'timestamptz' }) created_at: Date;
}
