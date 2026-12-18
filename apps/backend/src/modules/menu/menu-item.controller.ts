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
  UploadResultResponseDTO,
  UploadSignatureResponseDTO,
} from "./menu-item.dto";
import { Transaction } from "@repo/db";
import { getPaginationResponse } from "@repo/core";
import { MessageResponseDTO } from "@/common/dto";
import { RestaurantIdParamDTO } from "./menu-category.dto";
import { UploadedFile, UseInterceptors } from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { ApiConsumes } from "@nestjs/swagger";
import { ValidationException } from "@/common/errors";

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
        imagePublicId: item.imagePublicId,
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
        imagePublicId: item.imagePublicId,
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
        imagePublicId: item.imagePublicId,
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
        imagePublicId: item.imagePublicId,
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

  /** Get a signed Cloudinary upload for this restaurant's menu images. */
  @Post("restaurants/:restaurantId/menu/upload-signature")
  @ValidateResponse(UploadSignatureResponseDTO)
  async uploadSignature(
    @Ctx("user") ctx: RequestContext,
    @Param() p: RestaurantIdParamDTO,
  ): Promise<UploadSignatureResponseDTO> {
    const sig = await this.menuItemService.getUploadSignature(
      ctx,
      ctx.data.userId,
      p.restaurantId,
    );
    return {
      message: ctx.translate("success.entity_fetched", {
        args: { entity: "Upload signature" },
      }),
      data: sig,
    };
  }

  /** Upload a menu image THROUGH the backend (multipart form field "file"). */
  @Post("restaurants/:restaurantId/menu/upload")
  @ApiConsumes("multipart/form-data")
  @UseInterceptors(FileInterceptor("file"))
  @ValidateResponse(UploadResultResponseDTO)
  async uploadImage(
    @Ctx("user") ctx: RequestContext,
    @Param() p: RestaurantIdParamDTO,
    @UploadedFile() file?: Express.Multer.File,
  ): Promise<UploadResultResponseDTO> {
    if (!file) {
      throw new ValidationException([
        {
          property: "file",
          constraints: { required: "An image file is required" },
        } as any,
      ]);
    }
    if (!file.mimetype.startsWith("image/")) {
      throw new ValidationException([
        {
          property: "file",
          constraints: { mimetype: "File must be an image" },
        } as any,
      ]);
    }
    if (file.size > 5 * 1024 * 1024) {
      throw new ValidationException([
        {
          property: "file",
          constraints: { size: "Image must be under 5MB" },
        } as any,
      ]);
    }
    const result = await this.menuItemService.uploadImage(
      ctx,
      ctx.data.userId,
      p.restaurantId,
      file,
    );
    return {
      message: ctx.translate("success.entity_created", {
        args: { entity: "Image" },
      }),
      data: result,
    };
  }
}
