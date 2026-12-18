import { Column, DeepPartial, Entity, JoinColumn, ManyToOne } from "typeorm";
import { BaseEntity } from "./base.entity";
import { MenuCategory } from "./menu-category.entity";
import { Restaurant } from "./restaurant.entity";

export interface ModifierOption {
  id: string;
  name: string;
  priceDelta: number; // minor units; + for upcharge, 0 for free, - for discount
}
export interface ModifierGroup {
  id: string;
  name: string;
  required: boolean;
  minSelect: number;
  maxSelect: number;
  options: ModifierOption[];
}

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

  @Column({ type: "varchar", nullable: true })
  imagePublicId: string | null;

  @Column({ type: "jsonb", nullable: true })
  modifierGroups: ModifierGroup[] | null;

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
