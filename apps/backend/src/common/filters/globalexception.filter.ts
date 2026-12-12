import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpStatus,
  Logger,
} from "@nestjs/common";
import { Response } from "express";
import { BaseException, BaseExceptionSymbol } from "../errors";
import { RequestContext } from "../request-context";

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const http = host.switchToHttp();
    const res = http.getResponse<Response>();
    const ctx = new RequestContext(host as any);

    if (exception && (exception as any)[BaseExceptionSymbol]) {
      const ex = exception as BaseException;
      return res.status(ex.status).json({
        statusCode: ex.status,
        message: ex.err(ctx),
        error: ex.errorCode,
        meta: ex.meta(ctx),
      });
    }

    Logger.error(exception, "GlobalExceptionFilter");
    return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      message: ctx.translate("error.common.unknown"),
      error: "ERR-0000",
      meta: null,
    });
  }
}
