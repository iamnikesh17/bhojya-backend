import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from "@nestjs/common";
import { ApiCookieAuth, ApiTags } from "@nestjs/swagger";
import { MenuCategoryService } from "./menu-category.service";
import { Ctx, ValidateResponse } from "@/common/decorators";
import { RequestContext } from "@/common/request-context";
import {
  CategoryIdParamDTO,
  CategoryListResponseDTO,
  CreateCategoryRequestDTO,
  CreateCategoryResponseDTO,
  RestaurantIdParamDTO,
  UpdateCategoryRequestDTO,
} from "./menu-category.dto";
import { Transaction } from "@repo/db";
import { MessageResponseDTO } from "@/common/dto";

@ApiTags("menu-categories")
@ApiCookieAuth()
@Controller("")
export class MenuCategoryController {
  constructor(private categoryService: MenuCategoryService) {}

  /**
   * Create a category
   */
  @Post("restaurants/:restaurantId/categories")
  @Transaction()
  @ValidateResponse(CreateCategoryResponseDTO)
  async create(
    @Ctx("user") ctx: RequestContext,
    @Param() param: RestaurantIdParamDTO,
    @Body() body: CreateCategoryRequestDTO,
  ): Promise<CreateCategoryResponseDTO> {
    const category = await this.categoryService.create(
      ctx,
      ctx.data.userId,
      param.restaurantId,
      body,
    );

    return {
      message: ctx.translate("success.entity_created", {
        args: { entity: "Category" },
      }),
      data: {
        id: category.id,
        name: category.name,
        sortOrder: category.sortOrder,
        isActive: category.isActive,
      },
    };
  }

  /**List Categories */
  @Get("restaurants/:restaurantId/categories")
  @ValidateResponse(CategoryListResponseDTO)
  async list(
    @Ctx("user") ctx: RequestContext,
    @Param() param: RestaurantIdParamDTO,
  ): Promise<CategoryListResponseDTO> {
    const categories = await this.categoryService.findMany(
      ctx,
      ctx.data.userId,
      param.restaurantId,
    );

    return {
      message: ctx.translate("success.entity_fetched", {
        args: { entity: "Category" },
      }),
      data: categories.map((c) => ({
        id: c.id,
        name: c.name,
        sortOrder: c.sortOrder,
        isActive: c.isActive,
      })),
    };
  }

  @Get("categories/:categoryId")
  @ValidateResponse(CreateCategoryResponseDTO)
  async get(
    @Ctx("user") ctx: RequestContext,
    @Param() p: CategoryIdParamDTO,
  ): Promise<CreateCategoryResponseDTO> {
    const c = await this.categoryService.findOne(
      ctx,
      ctx.data.userId,
      p.categoryId,
    );
    return {
      message: ctx.translate("success.entity_fetched", {
        args: { entity: "Category" },
      }),
      data: {
        id: c.id,
        name: c.name,
        sortOrder: c.sortOrder,
        isActive: c.isActive,
      },
    };
  }

  @Patch("categories/:categoryId")
  @Transaction()
  @ValidateResponse(CreateCategoryResponseDTO)
  async update(
    @Ctx("user") ctx: RequestContext,
    @Param() p: CategoryIdParamDTO,
    @Body() body: UpdateCategoryRequestDTO,
  ): Promise<CreateCategoryResponseDTO> {
    const c = await this.categoryService.update(
      ctx,
      ctx.data.userId,
      p.categoryId,
      body,
    );
    return {
      message: ctx.translate("success.entity_updated", {
        args: { entity: "Category" },
      }),
      data: {
        id: c.id,
        name: c.name,
        sortOrder: c.sortOrder,
        isActive: c.isActive,
      },
    };
  }

  @Delete("categories/:categoryId")
  @Transaction()
  @ValidateResponse(MessageResponseDTO)
  async remove(
    @Ctx("user") ctx: RequestContext,
    @Param() p: CategoryIdParamDTO,
  ): Promise<MessageResponseDTO> {
    await this.categoryService.delete(ctx, ctx.data.userId, p.categoryId);
    return {
      message: ctx.translate("success.entity_deleted", {
        args: { entity: "Category" },
      }),
    };
  }
}
