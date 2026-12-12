import { Column, Entity, JoinColumn, ManyToOne, OneToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Order } from './order.entity';
import { ProductVariant } from './product-variant.entity';
@Entity('order_items')
export class OrderItem {
  @PrimaryGeneratedColumn() id: number;
  @Column() order_id: number;
  @OneToOne(() => Order, (o) => o.item) @JoinColumn({ name: 'order_id' }) order: Order;
  @Column() product_variant_id: number;
  @ManyToOne(() => ProductVariant) @JoinColumn({ name: 'product_variant_id' }) variant: ProductVariant;
  @Column({ type: 'smallint' }) quantity: number;
  @Column({ type: 'numeric' }) unit_price: string;
  @Column({ type: 'jsonb' }) item_snapshot: { product_name: string; size: string; color: string; entity: string };
}
