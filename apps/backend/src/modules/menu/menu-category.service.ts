import { Injectable } from "@nestjs/common";
import {
  ConnectionService,
  EntityPatcherService,
  MenuCategory,
} from "@repo/db";
import { RestaurantService } from "../restaurant/restaurant.service";
import { RequestContext } from "@/common/request-context";
import {
  CreateCategoryRequestDTO,
  UpdateCategoryRequestDTO,
} from "./menu-category.dto";
import { Permission } from "@/common/permission";
import { EntityNotFoundException } from "@/common/errors";

@Injectable()
export class MenuCategoryService {
  constructor(
    private readonly connection: ConnectionService,
    private restaurantService: RestaurantService,
    private entityPatcher: EntityPatcherService,
  ) {}

  async create(
    ctx: RequestContext,
    userId: string,
    restaurantId: string,
    body: CreateCategoryRequestDTO,
  ) {
    await this.restaurantService.assertPermission(ctx, {
      restaurantId,
      userId,
      permission: Permission.MENU_MANAGE,
    });

    return await this.connection.getRepository(ctx, MenuCategory).save(
      new MenuCategory({
        name: body.name,
        restaurantId,
        sortOrder: body.sortOrder ?? 0,
        isActive: body.isActive ?? true,
      }),
    );
  }

  async findMany(ctx: RequestContext, userId: string, restaurantId: string) {
    await this.restaurantService.assertMember(ctx, { restaurantId, userId });

    return this.connection.getRepository(ctx, MenuCategory).find({
      where: {
        restaurantId,
      },
      order: { sortOrder: "ASC", createdAt: "ASC" },
    });
  }

  async findOne(ctx: RequestContext, userId: string, categoryId: string) {
    const category = await this.connection
      .getRepository(ctx, MenuCategory)
      .findOne({ where: { id: categoryId } });
    if (!category) throw new EntityNotFoundException("Category");
    await this.restaurantService.assertMember(ctx, {
      restaurantId: category.restaurantId,
      userId,
    }); // load THEN check
    return category;
  }

  async update(
    ctx: RequestContext,
    userId: string,
    categoryId: string,
    body: UpdateCategoryRequestDTO,
  ) {
    const category = await this.findOne(ctx, userId, categoryId);

    await this.restaurantService.assertPermission(ctx, {
      restaurantId: category.restaurantId,
      userId,
      permission: Permission.MENU_MANAGE,
    });

    this.entityPatcher.patch(category, body);

    return await this.connection
      .getRepository(ctx, MenuCategory)
      .save(category);
  }

  async delete(ctx: RequestContext, userId: string, categoryId: string) {
    const category = await this.findOne(ctx, userId, categoryId);

    await this.restaurantService.assertPermission(ctx, {
      restaurantId: category.restaurantId,
      userId,
      permission: Permission.MENU_MANAGE,
    });

    await this.connection.getRepository(ctx, MenuCategory).remove(category);
  }
}
