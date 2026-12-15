import { Column, DeepPartial, Entity, JoinColumn, ManyToOne } from "typeorm";
import { BaseEntity } from "./base.entity";
import { Restaurant } from "./restaurant.entity";

@Entity("menu_categories")
export class MenuCategory extends BaseEntity {
  constructor(input?: DeepPartial<MenuCategory>) {
    super(input);
  }

  @Column()
  name: string;

  @Column()
  restaurantId: string;

  @ManyToOne(() => Restaurant, { onDelete: "CASCADE" })
  @JoinColumn({ name: "restaurantId" })
  restaurant?: Restaurant;

  @Column({ type: "int", default: 0 })
  sortOrder: number;

  @Column({ default: true })
  isActive: boolean;
}
