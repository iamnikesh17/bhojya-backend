import { RequestContext } from "@/common/request-context";
import { Injectable } from "@nestjs/common";
import { ConnectionService, User } from "@repo/db";
import { hash } from "bcryptjs";

@Injectable()
export class UserService {
  constructor(private connection: ConnectionService) {}

  findByEmail(ctx: RequestContext, email: string) {
    return this.connection
      .getRepository(ctx, User)
      .findOne({ where: { email } });
  }

  findById(ctx: RequestContext, id: string) {
    return this.connection.getRepository(ctx, User).findOne({ where: { id } });
  }

  async createUser(
    ctx: RequestContext,
    input: { email: string; name: string; password: string },
  ) {
    const passwordHash = await hash(input.password, 10);

    return await this.connection.getRepository(ctx, User).save(
      new User({
        email: input.email,
        name: input.name,
        password: passwordHash,
      }),
    );
  }

  async verifyUser(ctx: RequestContext, email: string) {
    const user = await this.findByEmail(ctx, email);

    if (!user) return null;

    user.isVerified = true;

    return await this.connection.getRepository(ctx, User).save(user);
  }
}
