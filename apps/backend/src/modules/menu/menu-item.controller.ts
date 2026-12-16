import { Body, Controller, Param, Post } from "@nestjs/common";
import { ApiCookieAuth, ApiTags } from "@nestjs/swagger";
import { MenuItemService } from "./menu-item.service";
import { Ctx, ValidateResponse } from "@/common/decorators";
import { RequestContext } from "@/common/request-context";
import {
  CategoryIdParamDTO,
  CreateItemRequestDTO,
  ItemResponseDTO,
} from "./menu-item.dto";
import { Transaction } from "@repo/db";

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
      },
    };
  }
}
