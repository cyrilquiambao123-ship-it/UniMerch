import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';
@Entity('payment_methods')
export class PaymentMethod {
  @PrimaryGeneratedColumn() id: number;
  @Column() college_id: number;
  @Column() method_type: 'GCASH' | 'MAYA';
  @Column() account_name: string;
  @Column() account_number: string;
  @Column({ type: 'text', nullable: true }) qr_image_key: string | null;
  @Column() is_active: boolean;
  @CreateDateColumn({ type: 'timestamptz' }) created_at: Date;
}
