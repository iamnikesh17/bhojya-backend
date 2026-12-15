import { DynamicModule, Module, ModuleMetadata } from "@nestjs/common";
import { TypeOrmModule, TypeOrmModuleOptions } from "@nestjs/typeorm";
import { PostgresConnectionOptions } from "typeorm/driver/postgres/PostgresConnectionOptions.js";
import { Entities } from "./entities";
import { ConnectionService, EntityPatcherService } from "./services";

type ConnectionModuleOptions = Omit<PostgresConnectionOptions, "type">;

export interface ConnectionModuleAsyncOptions extends Pick<
  ModuleMetadata,
  "imports"
> {
  inject?: any[];
  useFactory: (
    ...args: any[]
  ) => Promise<ConnectionModuleOptions> | ConnectionModuleOptions;
}

@Module({})
export class DbModule {
  static forRoot(options: ConnectionModuleOptions): DynamicModule {
    return {
      module: DbModule,
      global: true,
      imports: [TypeOrmModule.forRoot(DbModule.getTypeormOptions(options))],
      providers: [ConnectionService],
      exports: [ConnectionService],
    };
  }

  static forRootAsync(options: ConnectionModuleAsyncOptions): DynamicModule {
    return {
      module: DbModule,
      global: true,
      imports: [
        ...(options.imports || []),
        TypeOrmModule.forRootAsync({
          inject: options.inject || [],
          useFactory: async (...args: any[]) =>
            DbModule.getTypeormOptions(await options.useFactory(...args)),
        }),
      ],
      providers: [ConnectionService, EntityPatcherService],
      exports: [ConnectionService, EntityPatcherService],
    };
  }

  private static getTypeormOptions(
    options: ConnectionModuleOptions,
  ): TypeOrmModuleOptions {
    return {
      ...options,
      type: "postgres",
      entities: Array.isArray(options.entities)
        ? [...options.entities, ...Entities]
        : Entities,
    };
  }
}
