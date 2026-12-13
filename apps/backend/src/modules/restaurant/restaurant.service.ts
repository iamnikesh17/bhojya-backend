import { RequestContext } from "@/common/request-context";
import { Injectable } from "@nestjs/common";
import {
  ConnectionService,
  Restaurant,
  RestaurantMember,
  RestaurantRole,
} from "@repo/db";
import {
  AddMemberRequestDTO,
  CreateRestaurantRequestDTO,
} from "./restaurant.dto";
import {
  AccessDeniedException,
  EntityNotFoundException,
  InsufficientPermissionException,
} from "@/common/errors";
import { Permission, ROLE_PERMISSIONS } from "@/common/permission";
import { UserService } from "../user/user.service";

@Injectable()
export class RestaurantService {
  constructor(
    private connection: ConnectionService,
    private userService: UserService,
  ) {}

  async create(
    ctx: RequestContext,
    userId: string,
    body: CreateRestaurantRequestDTO,
  ) {
    const restaurant = await this.connection
      .getRepository(ctx, Restaurant)
      .save(
        new Restaurant({
          name: body.name,
          ownerId: userId,
          address: body.address ?? null,
          phone: body.phone ?? null,
          currency: body.currency ?? "NPR",
        }),
      );

    await this.connection.getRepository(ctx, RestaurantMember).save(
      new RestaurantMember({
        restaurantId: restaurant.id,
        userId,
        role: RestaurantRole.OWNER,
      }),
    );

    return restaurant;
  }

  findMyRestaurants(ctx: RequestContext, userId: string) {
    return this.connection.getRepository(ctx, Restaurant).find({
      where: { members: { userId } },
      order: { createdAt: "DESC" },
    });
  }

  async getMembership(
    ctx: RequestContext,
    input: { restaurantId: string; userId: string },
  ) {
    const member = await this.connection
      .getRepository(ctx, RestaurantMember)
      .findOne({
        where: {
          restaurantId: input.restaurantId,
          userId: input.userId,
        },
      });

    if (!member) {
      throw new AccessDeniedException();
    }

    return member;
  }

  async assertMember(
    ctx: RequestContext,
    input: { restaurantId: string; userId: string },
  ): Promise<void> {
    const exists = await this.connection
      .getRepository(ctx, RestaurantMember)
      .exists({
        where: { restaurantId: input.restaurantId, userId: input.userId },
      });
    if (!exists) throw new AccessDeniedException();
  }

  async assertPermission(
    ctx: RequestContext,
    input: { restaurantId: string; userId: string; permission: Permission },
  ) {
    const member = await this.getMembership(ctx, {
      restaurantId: input.restaurantId,
      userId: input.userId,
    });

    if (!(ROLE_PERMISSIONS[member.role] ?? []).includes(input.permission)) {
      throw new InsufficientPermissionException();
    }
  }

  async addMember(
    ctx: RequestContext,
    actingUserId: string,
    restaurantId: string,
    body: AddMemberRequestDTO,
  ) {
    await this.assertPermission(ctx, {
      restaurantId,
      userId: actingUserId,
      permission: Permission.RESTAURANT_MANAGE,
    });

    const user = await this.userService.findByEmail(ctx, body.email);
    if (!user) {
      throw new EntityNotFoundException("User");
    }

    const existing = await this.connection
      .getRepository(ctx, RestaurantMember)
      .findOne({
        where: {
          restaurantId,
          userId: user.id,
        },
      });

    if (existing) return existing;

    return await this.connection.getRepository(ctx, RestaurantMember).save(
      new RestaurantMember({
        restaurantId,
        userId: user.id,
        role: body.role,
      }),
    );
  }
}
