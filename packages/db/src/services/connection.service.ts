import { Injectable } from "@nestjs/common";
import { CoreRequestContext, ENTITIY_MANAGER_KEY } from "@repo/core";
import {
  DataSource,
  EntityManager,
  ObjectLiteral,
  ObjectType,
  Repository,
} from "typeorm";

@Injectable()
export class ConnectionService {
  constructor(private dataSource: DataSource) {}

  async startTransaction(ctx: CoreRequestContext) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    (ctx as any)[ENTITIY_MANAGER_KEY] = queryRunner.manager;
  }

  async commitTransaction(ctx: CoreRequestContext) {
    const manager: EntityManager = (ctx as any)[ENTITIY_MANAGER_KEY];
    if (manager) await manager.queryRunner?.commitTransaction();
    await Promise.all(ctx.cb.map((cb) => cb()));
    ctx.clearCallback();
  }

  async rollbackTransaction(ctx: CoreRequestContext) {
    const manager: EntityManager = (ctx as any)[ENTITIY_MANAGER_KEY];
    if (manager) await manager.queryRunner?.rollbackTransaction();
    ctx.clearCallback();
  }

  async releaseTransaction(ctx: CoreRequestContext) {
    const manager: EntityManager = (ctx as any)[ENTITIY_MANAGER_KEY];
    await manager.queryRunner?.release();
    (ctx as any)[ENTITIY_MANAGER_KEY] = null;
  }

  get rawConnection() {
    return this.dataSource;
  }

  getRepository<Entity extends ObjectLiteral>(
    ctx: CoreRequestContext | undefined,
    target: ObjectType<Entity>,
  ): Repository<Entity> {
    if (ctx instanceof CoreRequestContext) {
      let entityManager: EntityManager = (ctx as any)?.[ENTITIY_MANAGER_KEY];
      if (!entityManager || entityManager.queryRunner?.isReleased) {
        entityManager = this.dataSource.manager;
      }
      return entityManager.getRepository(target);
    }
    return this.dataSource.getRepository(target);
  }

  getEntityManager(ctx?: CoreRequestContext): EntityManager {
    if (ctx instanceof CoreRequestContext) {
      let entityManager: EntityManager = (ctx as any)?.[ENTITIY_MANAGER_KEY];
      if (!entityManager || entityManager.queryRunner?.isReleased) {
        entityManager = this.dataSource.manager;
      }
      return entityManager;
    }
    return this.dataSource.manager;
  }
}
