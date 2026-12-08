import { DynamicModule, Module, Provider } from "@nestjs/common";
import Keyv from "keyv";
import { CacheService } from "./cache.service";
import { CACHE_INSTANCE, CACHE_OPTIONS } from "./constants";
import { CacheModuleAsyncOptions, CacheModuleOptions } from "./interfaces";

@Module({})
export class RxCacheModule {
  static forRootAsync(options: CacheModuleAsyncOptions): DynamicModule {
    const providers: Provider[] = [
      {
        provide: CACHE_OPTIONS,
        useFactory: async (...args: any[]) => {
          const config = await options.useFactory(...args);

          return config;
        },
        inject: options.inject || [],
      },
      {
        provide: CACHE_INSTANCE,
        useFactory: (opts: CacheModuleOptions) => {
          return new Keyv(opts.keyvOptions);
        },
        inject: [CACHE_OPTIONS],
      },
      CacheService,
    ];

    if (options.class) {
      providers.push({
        provide: options.class,
        useExisting: CacheService,
      });
    }

    return {
      module: RxCacheModule,
      imports: options.imports,
      global: options.isGlobal,
      providers,
      exports: [
        CacheService,
        CACHE_INSTANCE,
        ...(options.class ? [options.class] : []),
      ],
    };
  }
}
