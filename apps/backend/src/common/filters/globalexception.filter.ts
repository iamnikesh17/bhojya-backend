import {
  ArgumentsHost,
  BadRequestException,
  Catch,
  HttpException,
  Injectable,
  Logger,
} from "@nestjs/common";
import { BaseExceptionFilter } from "@nestjs/core";
import { REQUEST_CONTEXT_KEY } from "@repo/core";
import { QueryFailedError } from "typeorm";
import { BaseException, BaseExceptionSymbol } from "../errors";
import { RequestContext } from "../request-context";

@Catch()
@Injectable()
export class GlobalExceptionFilter extends BaseExceptionFilter {
  constructor() {
    super();
  }

  catch(baseException: unknown, host: ArgumentsHost) {
    const req = host.switchToHttp().getRequest();
    const ctx: RequestContext = req[REQUEST_CONTEXT_KEY];
    let exception = baseException;

    if (exception instanceof QueryFailedError) {
      exception = this.handleDatabaseError(ctx, exception) || exception;
    }

    if (this.isCustomError(exception)) {
      Logger.error(exception, { component: "GlobalExceptionFilter" });
      exception = new HttpException(
        {
          statusCode: exception.status,
          message: exception.err(ctx) || exception.message,
          error: exception.errorCode,
          meta: exception.meta?.(ctx),
        },
        exception.status,
      );
    }

    super.catch(exception, host);
  }

  private isCustomError(exception: any): exception is BaseException {
    return !!exception[BaseExceptionSymbol];
  }

  private handleDatabaseError(
    ctx: RequestContext,
    baseException: QueryFailedError,
  ) {
    if ("code" in baseException && baseException.code === "22003") {
      return new BadRequestException(
        ctx.translate("error.others.numeric_value_out_of_range"),
      );
    }
  }
}
