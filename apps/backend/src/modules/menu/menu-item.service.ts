import { RequestContext } from "@/common/request-context";
import { Injectable } from "@nestjs/common";
import { ConnectionService, EntityPatcherService } from "@repo/db";
import {
  CreateItemRequestDTO,
  ListItemQueryDTO,
  UpdateItemRequestDTO,
} from "./menu-item.dto";
import { MenuCategoryService } from "./menu-category.service";
import { RestaurantService } from "../restaurant/restaurant.service";
import { Permission } from "@/common/permission";
import { MenuItem } from "@repo/db/dist/entities/menu-item.entity";
import { ILike } from "typeorm";
import { EntityNotFoundException } from "@/common/errors";

@Injectable()
export class MenuItemService {
  constructor(
    private connection: ConnectionService,
    private categoryService: MenuCategoryService,
    private restaurantService: RestaurantService,
    private entityPatcher: EntityPatcherService,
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

  async findMany(
    ctx: RequestContext,
    userId: string,
    categoryId: string,
    query: ListItemQueryDTO,
  ) {
    await this.categoryService.findOne(ctx, userId, categoryId);

    return this.connection.getRepository(ctx, MenuItem).findAndCount({
      where: {
        categoryId,
        isAvailable: query.isAvailable,
        name: query.query ? ILike(`%${query.query}%`) : undefined,
      },
      order: { createdAt: "DESC" },
      skip: (query.page || 0) * (query.take || 20),
      take: query.take || 20,
    });
  }

  async findOne(
    ctx: RequestContext,
    userId: string,
    itemId: string,
  ): Promise<MenuItem> {
    const item = await this.connection
      .getRepository(ctx, MenuItem)
      .findOne({ where: { id: itemId } });
    if (!item) throw new EntityNotFoundException("Menu item");
    await this.restaurantService.assertMember(ctx, {
      restaurantId: item.restaurantId,
      userId,
    }); // denormalized → no join
    return item;
  }

  async update(
    ctx: RequestContext,
    userId: string,
    itemId: string,
    body: UpdateItemRequestDTO,
  ) {
    const item = await this.findOne(ctx, userId, itemId);

    await this.restaurantService.assertPermission(ctx, {
      restaurantId: item.restaurantId,
      userId,
      permission: Permission.MENU_MANAGE,
    });

    this.entityPatcher.patch(item, body);

    return this.connection.getRepository(ctx, MenuItem).save(item);
  }

  async delete(
    ctx: RequestContext,
    userId: string,
    itemId: string,
  ): Promise<void> {
    const item = await this.findOne(ctx, userId, itemId);
    await this.restaurantService.assertPermission(ctx, {
      restaurantId: item.restaurantId,
      userId,
      permission: Permission.MENU_MANAGE,
    });
    await this.connection.getRepository(ctx, MenuItem).remove(item);
  }
}
