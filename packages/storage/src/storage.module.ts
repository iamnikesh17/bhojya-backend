import { DynamicModule, Module } from "@nestjs/common";
import { STORAGE_OPTIONS } from "./constants";
import { StorageModuleAsyncOptions } from "./interfaces";
import { StorageService } from "./storage.service";

@Module({})
export class RxStorageModule {
  static forRootAsync(options: StorageModuleAsyncOptions): DynamicModule {
    return {
      module: RxStorageModule,
      global: options.isGlobal,
      imports: options.imports || [],
      providers: [
        {
          provide: STORAGE_OPTIONS,
          useFactory: options.useFactory,
          inject: options.inject || [],
        },
        StorageService,
      ],
      exports: [StorageService],
    };
  }
}
