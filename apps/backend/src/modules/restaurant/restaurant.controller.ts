import { Body, Controller, Get, Param, Post } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { RestaurantService } from "./restaurant.service";
import { Ctx, ValidateResponse } from "@/common/decorators";
import { RequestContext } from "@/common/request-context";
import {
  AddMemberRequestDTO,
  CreateRestaurantRequestDTO,
  ListRestaurantResponseDTO,
  MemberResponseDTO,
  RestaurantIdParamDTO,
  RestaurantResponseDTO,
} from "./restaurant.dto";
import { Transaction } from "@repo/db";

@ApiTags("restaurants")
@Controller("restaurants")
export class RestaurantController {
  constructor(private restaurantService: RestaurantService) {}

  /**
   * Create a restaurant
   */
  @Post()
  @Transaction()
  @ValidateResponse(RestaurantResponseDTO)
  async create(
    @Ctx("user") ctx: RequestContext,
    @Body() body: CreateRestaurantRequestDTO,
  ): Promise<RestaurantResponseDTO> {
    const restaurant = await this.restaurantService.create(
      ctx,
      ctx.data.userId,
      body,
    );

    return {
      message: ctx.translate("success.entity_created", {
        args: { entity: "Restaurant" },
      }),
      data: {
        id: restaurant.id,
        name: restaurant.name,
        address: restaurant.address,
        phone: restaurant.phone,
        currency: restaurant.currency,
      },
    };
  }

  /**
   * List the restaurants
   */
  @Get()
  @Transaction()
  @ValidateResponse(ListRestaurantResponseDTO)
  async list(
    @Ctx("user") ctx: RequestContext,
  ): Promise<ListRestaurantResponseDTO> {
    const restaurants = await this.restaurantService.findMyRestaurants(
      ctx,
      ctx.data.userId,
    );

    return {
      message: ctx.translate("success.entity_fetched", {
        args: { entity: "Restaurants" },
      }),
      data: restaurants.map((r) => ({
        id: r.id,
        name: r.name,
        address: r.address,
        phone: r.phone,
        currency: r.currency,
      })),
    };
  }

  /**
   * Add a staff member
   */
  @Post(":restaurantId/members")
  async addMember(
    @Ctx("user") ctx: RequestContext,
    @Param() param: RestaurantIdParamDTO,
    @Body() body: AddMemberRequestDTO,
  ): Promise<MemberResponseDTO> {
    const member = await this.restaurantService.addMember(
      ctx,
      ctx.data.userId,
      param.restaurantId,
      body,
    );

    return {
      message: ctx.translate("success.entity_created", {
        args: { entity: "Member" },
      }),
      data: {
        id: member.id,
        userId: member.userId,
        role: member.role,
      },
    };
  }
}
