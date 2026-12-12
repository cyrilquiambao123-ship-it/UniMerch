import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { College } from './college.entity';
import { ProductVariant } from './product-variant.entity';
import { ProductImage } from './product-image.entity';
@Entity('products')
export class Product {
  @PrimaryGeneratedColumn() id: number;
  @Column() college_id: number;
  @ManyToOne(() => College) @JoinColumn({ name: 'college_id' }) college: College;
  @Column({ type: 'int', nullable: true }) department_id: number | null;
  @Column() name: string;
  @Column() description: string;
  @Column({ type: 'numeric' }) price: string; // NUMERIC comes back as a string: "350.00"
  @Column() category: string;
  @Column() event_name: string;
  @Column({ type: 'smallint' }) event_year: number;
  @Column({ type: 'varchar', nullable: true }) material: string | null;
  @Column({ type: 'varchar', nullable: true }) fit: string | null;
  @Column({ type: 'varchar', nullable: true }) print_method: string | null;
  @Column({ type: 'varchar', nullable: true }) care: string | null;
  @Column() is_active: boolean;
  @OneToMany(() => ProductVariant, (v) => v.product) variants: ProductVariant[];
  @OneToMany(() => ProductImage, (i) => i.product) images: ProductImage[];
  @CreateDateColumn({ type: 'timestamptz' }) created_at: Date;
  @UpdateDateColumn({ type: 'timestamptz' }) updated_at: Date;
}
