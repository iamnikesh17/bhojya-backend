import { ModuleMetadata } from "@nestjs/common";
import { Params as PinoLoggerParams } from "nestjs-pino";

export type LoggerModuleOptions = {
  ignoreContexts?: string[];
  pinoLogger?: PinoLoggerParams;
  middleware?:
    | {
        exclude?: string[];
      }
    | false;
};

export interface LoggerModuleAsyncOptions extends Pick<
  ModuleMetadata,
  "imports"
> {
  inject?: any[];
  useFactory: (
    ...args: any[]
  ) => Promise<LoggerModuleOptions> | LoggerModuleOptions;
}
