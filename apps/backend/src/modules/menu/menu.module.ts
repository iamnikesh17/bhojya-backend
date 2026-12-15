import { Module } from "@nestjs/common";
import { RestaurantModule } from "../restaurant/restaurant.module";
import { MenuCategoryController } from "./menu-category-controller";
import { MenuCategoryService } from "./menu-category.service";

@Module({
  imports: [RestaurantModule],
  controllers: [MenuCategoryController],
  providers: [MenuCategoryService],
  exports: [MenuCategoryService],
})
export class MenuModule {}
