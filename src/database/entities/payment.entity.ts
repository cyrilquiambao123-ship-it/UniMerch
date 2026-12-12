import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, OneToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Order } from './order.entity';
import { PaymentMethod } from './payment-method.entity';
import { PaymentSubmission } from './payment-submission.entity';
@Entity('payments')
export class Payment {
  @PrimaryGeneratedColumn() id: number;
  @Column() order_id: number;
  @OneToOne(() => Order, (o) => o.payment) @JoinColumn({ name: 'order_id' }) order: Order;
  @Column() payment_method_id: number;
  @ManyToOne(() => PaymentMethod) @JoinColumn({ name: 'payment_method_id' }) method: PaymentMethod;
  @Column({ type: 'varchar', nullable: true }) acknowledgment_no: string | null;
  @OneToMany(() => PaymentSubmission, (s) => s.payment) submissions: PaymentSubmission[];
  @CreateDateColumn({ type: 'timestamptz' }) created_at: Date;
}
