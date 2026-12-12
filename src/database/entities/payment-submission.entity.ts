import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Payment } from './payment.entity';
@Entity('payment_submissions')
export class PaymentSubmission {
  @PrimaryGeneratedColumn() id: number;
  @Column() payment_id: number;
  @ManyToOne(() => Payment, (p) => p.submissions) @JoinColumn({ name: 'payment_id' }) payment: Payment;
  @Column() reference_number: string;
  @Column({ type: 'numeric' }) amount_paid: string;
  @Column() receipt_file_key: string;
  @Column() status: 'PENDING_VERIFICATION' | 'APPROVED' | 'REJECTED';
  @Column({ type: 'timestamptz' }) submitted_at: Date;
  @Column({ type: 'int', nullable: true }) reviewed_by: number | null;
  @Column({ type: 'timestamptz', nullable: true }) reviewed_at: Date | null;
  @Column({ type: 'text', nullable: true }) review_reason: string | null;
}
