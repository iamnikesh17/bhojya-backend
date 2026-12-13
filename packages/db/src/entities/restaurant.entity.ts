import {
  Column,
  DeepPartial,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
} from "typeorm";
import { BaseEntity } from "./base.entity";
import { User } from "./user.entity";
import { RestaurantMember } from "./restaurant-member.entity";

@Entity("restaurants")
export class Restaurant extends BaseEntity {
  @Column()
  name: string;

  @Column("uuid")
  ownerId: string;

  @Column({ type: "varchar", nullable: true })
  address: string | null;

  @Column({ type: "varchar", nullable: true })
  phone: string | null;

  @Column({ default: "NPR" })
  currency: string;

  @Column({ type: "jsonb", nullable: true })
  settings: Record<string, unknown> | null;

  @ManyToOne(() => User)
  @JoinColumn({ name: "ownerId" })
  owner?: User;

  @OneToMany(() => RestaurantMember, (m) => m.restaurant)
  members?: RestaurantMember[];

  constructor(input?: DeepPartial<Restaurant>) {
    super(input);
  }
}
