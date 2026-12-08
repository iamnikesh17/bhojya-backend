import { ModuleMetadata } from "@nestjs/common";
import { KeyvOptions } from "keyv";

export type CacheModuleOptions = { keyvOptions: KeyvOptions };

export interface CacheModuleAsyncOptions extends Pick<
  ModuleMetadata,
  "imports"
> {
  inject: any[];
  useFactory: (
    ...args: any[]
  ) => Promise<CacheModuleOptions> | CacheModuleOptions;
  isGlobal?: boolean;
  class?: any;
}
