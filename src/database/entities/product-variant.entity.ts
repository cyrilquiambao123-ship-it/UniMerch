import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Product } from './product.entity';
@Entity('product_variants')
export class ProductVariant {
  @PrimaryGeneratedColumn() id: number;
  @Column() product_id: number;
  @ManyToOne(() => Product, (p) => p.variants) @JoinColumn({ name: 'product_id' }) product: Product;
  @Column() size: string;
  @Column() color: string;
  @Column() stock_quantity: number;
  @Column() is_active: boolean;
}
