import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
@Entity('order_status_history')
export class OrderStatusHistory {
  @PrimaryGeneratedColumn() id: number;
  @Column() order_id: number;
  @Column({ type: 'varchar', nullable: true }) from_status: string | null;
  @Column() to_status: string;
  @Column({ type: 'int', nullable: true }) changed_by: number | null;
  @Column({ type: 'text', nullable: true }) reason: string | null;
  @Column({ type: 'timestamptz' }) changed_at: Date;
}
