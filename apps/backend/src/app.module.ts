import { MiddlewareConsumer, Module, NestModule } from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { APP_FILTER, APP_GUARD } from "@nestjs/core";
import { RxCacheModule } from "@repo/cache";
import { DbModule } from "@repo/db";
import { EventModule, RmqClientSerializer } from "@repo/event";
import { InitContextMiddleware, RxLoggerModule } from "@repo/logger";
import KeyvRedis from "@keyv/redis";
import { CacheService } from "./common/cache.service";
import { AppConfig, configuration } from "./common/config";
import { GlobalExceptionFilter } from "./common/filters";
import { AuthGuard } from "./common/guards";
import { AuthModule } from "./modules/auth/auth.module";
import { RestaurantModule } from "./modules/restaurant/restaurant.module";
import { MenuModule } from "./modules/menu/menu.module";
import { RxStorageModule } from "@repo/storage";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
      envFilePath: "../../.env",
    }),
    RxLoggerModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService<AppConfig, true>) => {
        const logs = config.get("apiOptions.logs", { infer: true });

        return {
          ignoreContexts: [
            "RouterExplorer",
            "RoutesResolver",
            "InstanceLoader",
          ],
          pinoLogger: {
            pinoHttp: {
              transport:
                logs === "dev"
                  ? { target: "pino-pretty", options: { singleLine: true } }
                  : undefined,
            },
          },
        };
      },
    }),
    DbModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService<AppConfig, true>) => {
        const db = config.get("database", { infer: true });
        return {
          url: db.url,
          logging: db.logging,
          ssl: db.ssl ? { rejectUnauthorized: false } : false,
          synchronize: db.synchronize,
        };
      },
    }),
    RxCacheModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      isGlobal: true,
      class: CacheService,
      useFactory: (config: ConfigService<AppConfig, true>) => ({
        keyvOptions: {
          store: new KeyvRedis(config.get("redis.cacheUrl", { infer: true })),
        },
      }),
    }),
    EventModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService<AppConfig, true>) => {
        const mq = config.get("messageQueue", { infer: true });
        return {
          socketOptions: {
            jwtSecret: config.get("apiOptions.jwtSecret", { infer: true }),
            redisUrl: config.get("redis.socketUrl", { infer: true }),
          },
          activityQueue: {
            urls: mq.urls,
            queue: mq.activityQueueName,
            queueOptions: { durable: true },
            serializer: new RmqClientSerializer(),
          },
        };
      },
    }),
    RxStorageModule.forRootAsync({
      imports: [ConfigModule],
      isGlobal: true,
      inject: [ConfigService],
      useFactory: (config: ConfigService<AppConfig, true>) => {
        const s = config.get("storage", { infer: true });

        return {
          cloudName: s.cloudName,
          apiKey: s.apiKey,
          apiSecret: s.apiSecret,
        };
      },
    }),
    AuthModule,
    RestaurantModule,
    MenuModule,
  ],
  providers: [
    { provide: APP_FILTER, useClass: GlobalExceptionFilter },
    { provide: APP_GUARD, useClass: AuthGuard },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(InitContextMiddleware).forRoutes("*");
  }
}
