import { RequestContext } from "@/common/request-context";
import { Injectable } from "@nestjs/common";
import { ConnectionService } from "@repo/db";
import { CreateItemRequestDTO } from "./menu-item.dto";
import { MenuCategoryService } from "./menu-category.service";
import { RestaurantService } from "../restaurant/restaurant.service";
import { Permission } from "@/common/permission";
import { MenuItem } from "@repo/db/dist/entities/menu-item.entity";

@Injectable()
export class MenuItemService {
  constructor(
    private connection: ConnectionService,
    private categoryService: MenuCategoryService,
    private restaurantService: RestaurantService,
  ) {}

  async create(
    ctx: RequestContext,
    userId: string,
    categoryId: string,
    body: CreateItemRequestDTO,
  ) {
    const category = await this.categoryService.findOne(
      ctx,
      userId,
      categoryId,
    );

    await this.restaurantService.assertPermission(ctx, {
      restaurantId: category.restaurantId,
      userId,
      permission: Permission.MENU_MANAGE,
    });

    return await this.connection.getRepository(ctx, MenuItem).save(
      new MenuItem({
        name: body.name,
        description: body.description ?? null,
        price: body.price,
        isAvailable: body.isAvailable ?? true,
        categoryId: category.id,
        restaurantId: category.restaurantId,
      }),
    );
  }
}
