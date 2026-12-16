export * from "./base.entity";
export * from "./user.entity";
export * from "./restaurant-member.entity";
export * from "./restaurant.entity";
export * from "./menu-category.entity";
export * from "./menu-item.entity";

import { MenuCategory } from "./menu-category.entity";
import { MenuItem } from "./menu-item.entity";
import { RestaurantMember } from "./restaurant-member.entity";
import { Restaurant } from "./restaurant.entity";
import { User } from "./user.entity";

export const Entities = [
  User,
  Restaurant,
  RestaurantMember,
  MenuCategory,
  MenuItem,
];
