import { DynamicModule, Global, Module, ModuleMetadata } from "@nestjs/common";
import {
  ClientProxyFactory,
  RmqOptions,
  Transport,
} from "@nestjs/microservices";
import { ACTIVITY_QUEUE, EVENT_MODULE_OPTIONS } from "./constants";
import { EventService } from "./event.service";
import { RestaurantGateway } from "./gateways/restaurant.gateway";
import { WebsocketAuthGuard } from "./guards/websocket-guard";
import { RedisIoAdapter } from "./redis.adapter";

export type EventModuleOptions = {
  socketOptions: {
    jwtSecret: string;
    path?: string;
    redisUrl?: string;
    adminUiPassword?: string;
  };
  activityQueue?: RmqOptions["options"];
};
export interface EventModuleAsyncOptions extends Pick<
  ModuleMetadata,
  "imports"
> {
  inject?: any[];
  useFactory: (
    ...args: any[]
  ) => Promise<EventModuleOptions> | EventModuleOptions;
}

@Global()
@Module({})
export class EventModule {
  static forRootAsync(options: EventModuleAsyncOptions): DynamicModule {
    return {
      module: EventModule,
      imports: options.imports || [],
      providers: [
        {
          provide: EVENT_MODULE_OPTIONS,
          useFactory: options.useFactory,
          inject: options.inject || [],
        },
        {
          provide: ACTIVITY_QUEUE,
          inject: [EVENT_MODULE_OPTIONS],
          useFactory: (o: EventModuleOptions) =>
            o.activityQueue
              ? ClientProxyFactory.create({
                  transport: Transport.RMQ,
                  options: o.activityQueue,
                })
              : null,
        },
        WebsocketAuthGuard,
        RestaurantGateway,
        EventService,
        RedisIoAdapter,
      ],
      exports: [
        RestaurantGateway,
        WebsocketAuthGuard,
        EventService,
        RedisIoAdapter,
        ACTIVITY_QUEUE,
      ],
    };
  }
}
