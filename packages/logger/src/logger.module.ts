import {
  DynamicModule,
  Global,
  Inject,
  MiddlewareConsumer,
  Module,
  NestModule,
  Provider,
} from "@nestjs/common";
import {
  LoggerModule as PinoLoggerModule,
  Logger as NestJSPinoLogger,
  Params as PinoLoggerParams,
} from "nestjs-pino";
import { LOGGER_INIT, LOGGER_OPTIONS } from "./constants";
import { InitContextMiddleware } from "./initContext.middleware";
import { LoggerModuleAsyncOptions, LoggerModuleOptions } from "./interfaces";
import { RxLogger } from "./logger.service";

@Global()
@Module({})
export class RxLoggerModule implements NestModule {
  constructor(
    @Inject(LOGGER_OPTIONS)
    private readonly options: LoggerModuleOptions,
  ) {}

  configure(consumer: MiddlewareConsumer) {
    if (this.options.middleware === false) return;
    const excludePatterns = this.options.middleware?.exclude || [];
    consumer
      .apply(InitContextMiddleware)
      .exclude(...excludePatterns)
      .forRoutes("*");
  }

  static forRoot(options: LoggerModuleOptions = {}): DynamicModule {
    const optionsProvider = {
      provide: LOGGER_OPTIONS,
      useValue: options,
    };

    return {
      module: RxLoggerModule,
      imports: [
        PinoLoggerModule.forRoot(this.createPinoLoggerOptions(options)),
      ],
      ...this.createBaseModuleConfig(optionsProvider),
    };
  }

  static forRootAsync(options: LoggerModuleAsyncOptions): DynamicModule {
    const optionsProvider = {
      provide: LOGGER_OPTIONS,
      useFactory: async (...args: any[]) => {
        const config = await options.useFactory(...args);

        return config;
      },
      inject: options.inject || [],
    };

    return {
      module: RxLoggerModule,
      imports: [
        ...(options.imports || []),
        PinoLoggerModule.forRootAsync({
          imports: options.imports || [],
          useFactory: async (...args: any[]) => {
            const factoryOptions = await options.useFactory(...args);

            return this.createPinoLoggerOptions(factoryOptions);
          },
          inject: options.inject || [],
        }),
      ],
      ...this.createBaseModuleConfig(optionsProvider),
    };
  }

  private static createPinoLoggerOptions(
    options: LoggerModuleOptions,
  ): PinoLoggerParams {
    return {
      ...options.pinoLogger,
      pinoHttp: {
        autoLogging: false,
        level: "info",
        ...options.pinoLogger?.pinoHttp,
      },
    };
  }

  private static createBaseModuleConfig(
    optionsProvider: Provider,
  ): Pick<DynamicModule, "providers" | "exports" | "global"> {
    return {
      providers: [
        optionsProvider,
        InitContextMiddleware,
        {
          provide: LOGGER_INIT,
          useFactory: (
            logger: NestJSPinoLogger,
            options: LoggerModuleOptions,
          ) => {
            RxLogger.init(logger, options);

            return true;
          },
          inject: [NestJSPinoLogger, LOGGER_OPTIONS],
        },
        RxLogger,
      ],
      exports: [RxLogger],
      global: true,
    };
  }
}
