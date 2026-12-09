import { CanActivate, ExecutionContext, Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { Reflector } from "@nestjs/core";
import { decodePayload } from "@repo/core";
import { Request } from "express";
import { UserPayload } from "../../types/jwt";
import { AppConfig } from "../config";
import { IS_PUBLIC_KEY } from "../constants";
import { NotAuthorizedException } from "../errors";

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private config: ConfigService<AppConfig, true>,
  ) {}

  canActivate(context: ExecutionContext): boolean {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    const req = context.switchToHttp().getRequest<Request>();
    const token = (req as any).cookies?.["access_token"];

    if (token) {
      const result = decodePayload<UserPayload>(
        token,
        this.config.get("apiOptions.jwtSecret", { infer: true }),
      );
      if (result.valid) (req as any).user = result.data;
    }

    if (isPublic) return true;
    if (!(req as any).user) throw new NotAuthorizedException();
    return true;
  }
}
