import { CallHandler, ExecutionContext, NestInterceptor } from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { CoreRequestContext, ENTITIY_MANAGER_KEY } from "@repo/core";
import { Observable, catchError, concatMap, finalize } from "rxjs";
import { DataSource } from "typeorm";

export class TransactionInterceptor implements NestInterceptor {
  constructor(@InjectDataSource() private dataSource: DataSource) {}

  async intercept(
    context: ExecutionContext,
    next: CallHandler<any>,
  ): Promise<Observable<any>> {
    const ctx = new CoreRequestContext(context);
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    (ctx as any)[ENTITIY_MANAGER_KEY] = queryRunner.manager;

    return next.handle().pipe(
      concatMap(async (data) => {
        await queryRunner.commitTransaction();
        await Promise.all(ctx.cb.map((cb) => cb()));
        return data;
      }),
      catchError(async (err) => {
        await queryRunner.rollbackTransaction();
        throw err;
      }),
      finalize(async () => {
        await queryRunner.release();
      }),
    );
  }
}
