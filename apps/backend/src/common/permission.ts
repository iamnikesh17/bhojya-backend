import { RestaurantRole } from "@repo/db";

export enum Permission {
  RESTAURANT_MANAGE = "restaurant:manage", // staff + settings
  MENU_MANAGE = "menu:manage",
  TABLE_MANAGE = "table:manage",
  ORDER_CREATE = "order:create",
  ORDER_UPDATE = "order:update",
  ORDER_CANCEL = "order:cancel",
}

export const ROLE_PERMISSIONS: Record<RestaurantRole, Permission[]> = {
  [RestaurantRole.OWNER]: [
    Permission.RESTAURANT_MANAGE,
    Permission.MENU_MANAGE,
    Permission.TABLE_MANAGE,
    Permission.ORDER_CREATE,
    Permission.ORDER_UPDATE,
    Permission.ORDER_CANCEL,
  ],
  [RestaurantRole.MANAGER]: [
    Permission.RESTAURANT_MANAGE,
    Permission.MENU_MANAGE,
    Permission.TABLE_MANAGE,
    Permission.ORDER_CREATE,
    Permission.ORDER_UPDATE,
    Permission.ORDER_CANCEL,
  ],
  [RestaurantRole.WAITER]: [Permission.ORDER_CREATE, Permission.ORDER_UPDATE],
  [RestaurantRole.CHEF]: [Permission.ORDER_UPDATE],
};
