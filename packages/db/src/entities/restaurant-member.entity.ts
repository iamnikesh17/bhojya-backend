import {
  Column,
  DeepPartial,
  Entity,
  JoinColumn,
  ManyToOne,
  Unique,
} from "typeorm";
import { BaseEntity } from "./base.entity";
import { User } from "./user.entity";
import { Restaurant } from "./restaurant.entity";

export enum RestaurantRole {
  OWNER = "owner",
  MANAGER = "manager",
  WAITER = "waiter",
  CHEF = "chef",
}

@Entity("restaurant_members")
@Unique(["restaurantId", "userId"])
export class RestaurantMember extends BaseEntity {
  @Column("uuid")
  restaurantId: string;

  @Column("uuid")
  userId: string;

  @Column({
    type: "enum",
    enum: RestaurantRole,
    default: RestaurantRole.WAITER,
  })
  role: RestaurantRole;

  @ManyToOne(() => Restaurant, (r) => r.members, { onDelete: "CASCADE" })
  @JoinColumn({ name: "restaurantId" })
  restaurant?: Restaurant;

  @ManyToOne(() => User)
  @JoinColumn({ name: "userId" })
  user?: User;

  constructor(input?: DeepPartial<RestaurantMember>) {
    super(input);
  }
}
