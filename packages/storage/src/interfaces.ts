import { ModuleMetadata } from "@nestjs/common";

export type StorageModuleOptions = {
  cloudName: string;
  apiKey: string;
  apiSecret: string;
};

export interface StorageModuleAsyncOptions extends Pick<
  ModuleMetadata,
  "imports"
> {
  inject?: any[];
  useFactory: (
    ...args: any[]
  ) => Promise<StorageModuleOptions> | StorageModuleOptions;
  isGlobal?: boolean;
}
