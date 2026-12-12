import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, OneToOne, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { User } from './user.entity';
import { OrderItem } from './order-item.entity';
import { Payment } from './payment.entity';
import { Pickup } from './pickup.entity';
import { RefundRequest } from './refund-request.entity';
export type OrderStatus = 'PENDING_VERIFICATION' | 'READY_FOR_PICKUP' | 'CLAIMED' | 'REJECTED';
@Entity('orders')
export class Order {
  @PrimaryGeneratedColumn() id: number;
  @Column() order_code: string;
  @Column() buyer_id: number;
  @ManyToOne(() => User) @JoinColumn({ name: 'buyer_id' }) buyer: User;
  @Column() status: OrderStatus;
  @OneToOne(() => OrderItem, (i) => i.order) item: OrderItem;
  @OneToOne(() => Payment, (p) => p.order) payment: Payment;
  @OneToOne(() => Pickup, (p) => p.order) pickup: Pickup | null;
  @OneToOne(() => RefundRequest, (r) => r.order) refund: RefundRequest | null;
  @CreateDateColumn({ type: 'timestamptz' }) created_at: Date;
  @UpdateDateColumn({ type: 'timestamptz' }) updated_at: Date;
}
