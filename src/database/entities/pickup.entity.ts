import { Column, Entity, JoinColumn, OneToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Order } from './order.entity';
@Entity('pickups')
export class Pickup {
  @PrimaryGeneratedColumn() id: number;
  @Column() order_id: number;
  @OneToOne(() => Order, (o) => o.pickup) @JoinColumn({ name: 'order_id' }) order: Order;
  @Column() claim_code: string;
  @Column({ type: 'timestamptz' }) issued_at: Date;
  @Column({ type: 'timestamptz', nullable: true }) claimed_at: Date | null;
  @Column({ type: 'int', nullable: true }) released_by: number | null;
}
