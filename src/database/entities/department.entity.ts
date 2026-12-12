import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { College } from './college.entity';
@Entity('departments')
export class Department {
  @PrimaryGeneratedColumn() id: number;
  @Column() college_id: number;
  @ManyToOne(() => College) @JoinColumn({ name: 'college_id' }) college: College;
  @Column() code: string;
  @Column() name: string;
  @Column() is_active: boolean;
}
