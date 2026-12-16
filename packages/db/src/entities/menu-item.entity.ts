import { Column, DeepPartial, Entity, JoinColumn, ManyToOne } from "typeorm";
import { BaseEntity } from "./base.entity";
import { MenuCategory } from "./menu-category.entity";
import { Restaurant } from "./restaurant.entity";

@Entity("menu_items")
export class MenuItem extends BaseEntity {
  constructor(input?: DeepPartial<MenuItem>) {
    super(input);
  }

  @Column()
  name: string;

  @Column({ type: "text", nullable: true })
  description: string | null;

  @Column({ type: "int" })
  price: number;

  @Column({ default: true })
  isAvailable: boolean;

  @Column({ type: "varchar", nullable: true })
  imageUrl: string | null;

  @Column()
  categoryId: string;

  @ManyToOne(() => MenuCategory, { onDelete: "CASCADE" })
  @JoinColumn({ name: "categoryId" })
  category?: MenuCategory;

  @Column()
  restaurantId: string;

  @ManyToOne(() => Restaurant, { onDelete: "CASCADE" })
  @JoinColumn({ name: "restaurantId" })
  restaurant?: Restaurant;
}
