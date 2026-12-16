import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from "@nestjs/common";
import { ApiCookieAuth, ApiTags } from "@nestjs/swagger";
import { MenuItemService } from "./menu-item.service";
import { Ctx, ValidateResponse } from "@/common/decorators";
import { RequestContext } from "@/common/request-context";
import {
  CategoryIdParamDTO,
  CreateItemRequestDTO,
  ItemIdParamDTO,
  ItemResponseDTO,
  ListItemQueryDTO,
  ListItemResponseDTO,
  UpdateItemRequestDTO,
} from "./menu-item.dto";
import { Transaction } from "@repo/db";
import { getPaginationResponse } from "@repo/core";
import { MessageResponseDTO } from "@/common/dto";

@ApiTags("menu-items")
@ApiCookieAuth()
@Controller()
export class MenuItemController {
  constructor(private menuItemService: MenuItemService) {}

  /**Create a menu item */
  @Post("categories/:categoryId/items")
  @Transaction()
  @ValidateResponse(ItemResponseDTO)
  async create(
    @Ctx("user") ctx: RequestContext,
    @Param() param: CategoryIdParamDTO,
    @Body() body: CreateItemRequestDTO,
  ): Promise<ItemResponseDTO> {
    const item = await this.menuItemService.create(
      ctx,
      ctx.data.userId,
      param.categoryId,
      body,
    );

    return {
      message: ctx.translate("success.entity_created", {
        args: { entity: "Menu item" },
      }),
      data: {
        id: item.id,
        name: item.name,
        description: item.description,
        price: item.price,
        isAvailable: item.isAvailable,
        imageUrl: item.imageUrl,
        categoryId: item.categoryId,
        modifierGroups: item.modifierGroups
          ? item.modifierGroups.map((mg) => ({
              id: mg.id,
              name: mg.name,
              minSelect: mg.minSelect,
              maxSelect: mg.maxSelect,
              required: mg.required,
              options: mg.options.map((o) => ({
                id: o.id,
                name: o.name,
                priceDelta: o.priceDelta,
              })),
            }))
          : null,
      },
    };
  }

  /**
   * List items
   */
  @Get("categories/:categoryId/items")
  @ValidateResponse(ListItemResponseDTO)
  async list(
    @Ctx("user") ctx: RequestContext,
    @Param() param: CategoryIdParamDTO,
    @Query() query: ListItemQueryDTO,
  ): Promise<ListItemResponseDTO> {
    const [items, total] = await this.menuItemService.findMany(
      ctx,
      ctx.data.userId,
      param.categoryId,
      query,
    );

    return {
      message: ctx.translate("success.entity_fetched", {
        args: { entity: "Menu items" },
      }),
      data: items.map((item) => ({
        id: item.id,
        name: item.name,
        description: item.description,
        price: item.price,
        isAvailable: item.isAvailable,
        imageUrl: item.imageUrl,
        categoryId: item.categoryId,
        modifierGroups: item.modifierGroups
          ? item.modifierGroups.map((mg) => ({
              id: mg.id,
              name: mg.name,
              minSelect: mg.minSelect,
              maxSelect: mg.maxSelect,
              required: mg.required,
              options: mg.options.map((o) => ({
                id: o.id,
                name: o.name,
                priceDelta: o.priceDelta,
              })),
            }))
          : null,
      })),
      pagination: getPaginationResponse(items, total, query),
    };
  }

  /**
   * Get single menu item
   * */
  @Get("items/:itemId")
  @ValidateResponse(ItemResponseDTO)
  async get(
    @Ctx("user") ctx: RequestContext,
    @Param() p: ItemIdParamDTO,
  ): Promise<ItemResponseDTO> {
    const item = await this.menuItemService.findOne(
      ctx,
      ctx.data.userId,
      p.itemId,
    );
    return {
      message: ctx.translate("success.entity_fetched", {
        args: { entity: "Menu item" },
      }),
      data: {
        id: item.id,
        name: item.name,
        description: item.description,
        price: item.price,
        isAvailable: item.isAvailable,
        imageUrl: item.imageUrl,
        categoryId: item.categoryId,
        modifierGroups: item.modifierGroups
          ? item.modifierGroups.map((mg) => ({
              id: mg.id,
              name: mg.name,
              minSelect: mg.minSelect,
              maxSelect: mg.maxSelect,
              required: mg.required,
              options: mg.options.map((o) => ({
                id: o.id,
                name: o.name,
                priceDelta: o.priceDelta,
              })),
            }))
          : null,
      },
    };
  }

  /**
   * Update a menu item
   */
  @Patch("items/:itemId")
  @Transaction()
  @ValidateResponse(ItemResponseDTO)
  async update(
    @Ctx("user") ctx: RequestContext,
    @Param() p: ItemIdParamDTO,
    @Body() body: UpdateItemRequestDTO,
  ): Promise<ItemResponseDTO> {
    const item = await this.menuItemService.update(
      ctx,
      ctx.data.userId,
      p.itemId,
      body,
    );
    return {
      message: ctx.translate("success.entity_updated", {
        args: { entity: "Menu item" },
      }),
      data: {
        id: item.id,
        name: item.name,
        description: item.description,
        price: item.price,
        isAvailable: item.isAvailable,
        imageUrl: item.imageUrl,
        categoryId: item.categoryId,
        modifierGroups: item.modifierGroups
          ? item.modifierGroups.map((mg) => ({
              id: mg.id,
              name: mg.name,
              minSelect: mg.minSelect,
              maxSelect: mg.maxSelect,
              required: mg.required,
              options: mg.options.map((o) => ({
                id: o.id,
                name: o.name,
                priceDelta: o.priceDelta,
              })),
            }))
          : null,
      },
    };
  }

  /**
   * Delete a menu item
   */
  @Delete("items/:itemId")
  @Transaction()
  @ValidateResponse(MessageResponseDTO)
  async remove(
    @Ctx("user") ctx: RequestContext,
    @Param() p: ItemIdParamDTO,
  ): Promise<MessageResponseDTO> {
    await this.menuItemService.delete(ctx, ctx.data.userId, p.itemId);
    return {
      message: ctx.translate("success.entity_deleted", {
        args: { entity: "Menu item" },
      }),
    };
  }
}
