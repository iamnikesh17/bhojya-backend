import "reflect-metadata";
import { NestFactory, Reflector } from "@nestjs/core";
import { ConfigService } from "@nestjs/config";
import { Logger, ValidationPipe } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import cookieParser from "cookie-parser";
import { RxLogger } from "@repo/logger";
import { ACTIVITY_QUEUE, RedisIoAdapter } from "@repo/event";
import { AppConfig } from "./common/config";
import { AppModule } from "./app.module";
import { ValidationException } from "./common/errors";
import { ResponseValidationInterceptor } from "./common/interceptors";

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { bufferLogs: true });
  app.useLogger(app.get(RxLogger));

  const redisIoAdapter = app.get(RedisIoAdapter);
  await redisIoAdapter.connectToRedis();
  app.useWebSocketAdapter(redisIoAdapter);

  const config = app.get(ConfigService<AppConfig, true>);
  const { host, port, validateResponse } = config.get("apiOptions", {
    infer: true,
  });

  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      exceptionFactory: (errors) => {
        throw new ValidationException(errors);
      },
    }),
  );
  app.use(cookieParser());
  app.enableCors({ origin: true, credentials: true });

  if (validateResponse) {
    app.useGlobalInterceptors(
      new ResponseValidationInterceptor(app.get(Reflector)),
    );
  }

  const swaggerConfig = new DocumentBuilder()
    .setTitle("Bhojya API")
    .setDescription("Restaurant management API")
    .setVersion("1.0")
    .addCookieAuth("access_token")
    .build();
  SwaggerModule.setup(
    "docs",
    app,
    SwaggerModule.createDocument(app, swaggerConfig),
    {
      swaggerOptions: { withCredentials: true, persistAuthorization: true },
    },
  );

  const activityQueue = app.get<ClientProxy>(ACTIVITY_QUEUE);
  if (activityQueue) {
    try {
      await activityQueue.connect();
      Logger.log("Activity queue connected", "Bootstrap");
    } catch (e) {
      Logger.error(
        `Activity queue FAILED: ${(e as Error)?.message}`,
        "Bootstrap",
      );
    }
  }

  await app.listen(port, host);
  Logger.log(`Bhojya backend running on http://localhost:${port}`, "Bootstrap");
}
bootstrap();
