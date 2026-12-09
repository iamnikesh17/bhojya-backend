import { Inject, Injectable } from "@nestjs/common";
import { HttpAdapterHost } from "@nestjs/core";
import { IoAdapter } from "@nestjs/platform-socket.io";
import { instrument } from "@socket.io/admin-ui";
import { createAdapter } from "@socket.io/redis-adapter";
import { createClient } from "redis";
import { Server, ServerOptions } from "socket.io";
import { EVENT_MODULE_OPTIONS } from "./constants";
import { EventModuleOptions } from "./event.module";

@Injectable()
export class RedisIoAdapter extends IoAdapter {
  public redisClient: ReturnType<typeof createClient>;
  private redisAdapter: ReturnType<typeof createAdapter>;
  constructor(
    private httpAdapterHost: HttpAdapterHost,
    @Inject(EVENT_MODULE_OPTIONS) private options: EventModuleOptions,
  ) {
    super();
  }

  async connectToRedis() {
    const pub = createClient({ url: this.options.socketOptions.redisUrl });
    const sub = pub.duplicate();
    await pub.connect();
    await sub.connect();
    this.redisClient = pub;
    this.redisAdapter = createAdapter(pub, sub);
  }

  createIOServer(port: number, options?: Record<string, any>): Server {
    const so = this.options.socketOptions;
    if (options && so.path) options.path = so.path;
    if (options && so.adminUiPassword) {
      options.cors = { credentials: true, origin: ["https://admin.socket.io"] };
    }
    const httpServer = this.httpAdapterHost.httpAdapter?.getHttpServer();
    const server = new Server(httpServer || port, options as ServerOptions);
    if (so.adminUiPassword) {
      instrument(server, {
        auth: {
          type: "basic",
          username: "admin",
          password: so.adminUiPassword,
        },
        mode: "development",
      });
    }
    server.adapter(this.redisAdapter);
    return server;
  }
}
