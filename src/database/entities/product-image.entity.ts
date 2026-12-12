import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Product } from './product.entity';
@Entity('product_images')
export class ProductImage {
  @PrimaryGeneratedColumn() id: number;
  @Column() product_id: number;
  @ManyToOne(() => Product, (p) => p.images, { onDelete: 'CASCADE' }) @JoinColumn({ name: 'product_id' }) product: Product;
  @Column() file_key: string;
  @Column({ type: 'varchar', nullable: true }) color: string | null;
  @Column({ type: 'smallint' }) sort_order: number;
}
