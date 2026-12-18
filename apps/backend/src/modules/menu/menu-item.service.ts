import { RequestContext } from "@/common/request-context";
import { Injectable } from "@nestjs/common";
import { randomUUID } from "crypto";
import {
  ConnectionService,
  EntityPatcherService,
  MenuItem,
  ModifierGroup,
} from "@repo/db";
import { ILike } from "typeorm";
import {
  CreateItemRequestDTO,
  ListItemQueryDTO,
  ModifierGroupInputDTO,
  UpdateItemRequestDTO,
} from "./menu-item.dto";
import { MenuCategoryService } from "./menu-category.service";
import { RestaurantService } from "../restaurant/restaurant.service";
import { Permission } from "@/common/permission";
import { EntityNotFoundException } from "@/common/errors";
import { StorageService } from "@repo/storage";

@Injectable()
export class MenuItemService {
  constructor(
    private connection: ConnectionService,
    private categoryService: MenuCategoryService,
    private restaurantService: RestaurantService,
    private entityPatcher: EntityPatcherService,
    private storageService: StorageService,
  ) {}

  private buildModifierGroups(
    input?: ModifierGroupInputDTO[],
  ): ModifierGroup[] | null {
    if (!input) return null;
    return input.map((g) => ({
      id: randomUUID(),
      name: g.name,
      required: g.required,
      minSelect: g.minSelect,
      maxSelect: g.maxSelect,
      options: g.options.map((o) => ({
        id: randomUUID(),
        name: o.name,
        priceDelta: o.priceDelta,
      })),
    }));
  }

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
        modifierGroups: this.buildModifierGroups(body.modifierGroups),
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

    const oldPublicId = item.imagePublicId; // ← remember the current image before patching

    const { modifierGroups, ...rest } = body;
    this.entityPatcher.patch(item, rest); // copies name/price/imageUrl/imagePublicId…
    if (modifierGroups !== undefined) {
      item.modifierGroups = this.buildModifierGroups(modifierGroups);
    }

    const saved = await this.connection.getRepository(ctx, MenuItem).save(item);

    // the image was replaced → delete the OLD asset, but only AFTER the DB commits
    if (oldPublicId && oldPublicId !== saved.imagePublicId) {
      ctx.cb.push(() => this.storageService.deleteAsset(oldPublicId));
    }

    return saved;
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

  async getUploadSignature(
    ctx: RequestContext,
    userId: string,
    restaurantId: string,
  ) {
    await this.restaurantService.assertPermission(ctx, {
      restaurantId,
      userId,
      permission: Permission.MENU_MANAGE,
    });
    return this.storageService.getUploadSignature(
      `bhojya/${restaurantId}/menu`,
    );
  }

  async uploadImage(
    ctx: RequestContext,
    userId: string,
    restaurantId: string,
    file: Express.Multer.File,
  ) {
    await this.restaurantService.assertPermission(ctx, {
      restaurantId,
      userId,
      permission: Permission.MENU_MANAGE,
    });
    return this.storageService.uploadBuffer(
      file.buffer,
      `bhojya/${restaurantId}/menu`,
    );
  }
}
