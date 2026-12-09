import {
  CanActivate,
  ExecutionContext,
  Inject,
  Injectable,
} from "@nestjs/common";
import { WsException } from "@nestjs/websockets";
import { decodePayload } from "@repo/core";
import { Socket } from "socket.io";
import { EVENT_MODULE_OPTIONS } from "../constants";
import { EventModuleOptions } from "../event.module";
import { UserPayload } from "../types/jwt";

@Injectable()
export class WebsocketAuthGuard implements CanActivate {
  constructor(
    @Inject(EVENT_MODULE_OPTIONS) private options: EventModuleOptions,
  ) {}

  canActivate(context: ExecutionContext): boolean {
    if (context.getType() !== "ws") return true;
    return this.validateConnection(context.switchToWs().getClient());
  }

  validateConnection(client: Socket): boolean {
    const payload = this.extractPayload(client);
    if (!client.data) client.data = {};
    client.data.payload = payload;
    if (!payload) throw new WsException("Unauthorized");
    return true;
  }

  private extractPayload(client: Socket): UserPayload | undefined {
    const token = this.getToken(client);
    if (!token) return undefined;
    const r = decodePayload<UserPayload>(
      token,
      this.options.socketOptions.jwtSecret,
    );
    return r.valid ? r.data : undefined;
  }

  private getToken(client: Socket): string | undefined {
    const authToken = (client.handshake.auth as { token?: string })?.token;
    if (authToken) return authToken;
    const cookie = client.handshake.headers.cookie;
    const m = cookie
      ?.split(";")
      .map((c) => c.trim())
      .find((c) => c.startsWith("access_token="));
    return m ? m.slice("access_token=".length) : undefined;
  }
}

export const WebSocketMiddleware =
  (guard: WebsocketAuthGuard) =>
  (client: Socket, next: (err?: Error) => void) => {
    try {
      guard.validateConnection(client);
      next();
    } catch (e) {
      next(e as Error);
    }
  };
