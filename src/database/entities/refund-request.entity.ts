import { Column, Entity, JoinColumn, OneToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Order } from './order.entity';
@Entity('refund_requests')
export class RefundRequest {
  @PrimaryGeneratedColumn() id: number;
  @Column() order_id: number;
  @OneToOne(() => Order, (o) => o.refund) @JoinColumn({ name: 'order_id' }) order: Order;
  @Column() reason: string;
  @Column() status: 'REQUESTED' | 'REFUNDED' | 'REJECTED';
  @Column({ type: 'timestamptz' }) requested_at: Date;
  @Column({ type: 'int', nullable: true }) resolved_by: number | null;
  @Column({ type: 'timestamptz', nullable: true }) resolved_at: Date | null;
}
