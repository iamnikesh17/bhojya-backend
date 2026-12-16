import { Module } from "@nestjs/common";
import { RestaurantModule } from "../restaurant/restaurant.module";
import { MenuCategoryController } from "./menu-category-controller";
import { MenuCategoryService } from "./menu-category.service";
import { MenuItemController } from "./menu-item.controller";
import { MenuItemService } from "./menu-item.service";

@Module({
  imports: [RestaurantModule],
  controllers: [MenuCategoryController, MenuItemController],
  providers: [MenuCategoryService, MenuItemService],
  exports: [MenuCategoryService, MenuItemService],
})
export class MenuModule {}
