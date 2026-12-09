import { RequestContext } from "../request-context";

type Num = "0" | "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9";

export type CommonErrorCode = `ERR-00${Num}${Num}`;
export type AuthErrorCode = `ERR-01${Num}${Num}`;

/**
 * Common          -> ERR-0000 - ERR-0100
 * Authentication  -> ERR-0100 - ERR-0200
 */
export type ErrorCode = CommonErrorCode | AuthErrorCode;

export const BaseExceptionSymbol = Symbol("BaseException");

export abstract class BaseException<
  T extends ErrorCode = ErrorCode,
> extends Error {
  status: number;

  schema?: Record<string, any>;

  errorCode: T;

  [BaseExceptionSymbol] = true;

  constructor(input: {
    status: number;
    errorCode: T;
    schema?: Record<string, any>;
  }) {
    super();
    this.status = input.status;
    this.schema = input.schema;
    this.errorCode = input.errorCode;
  }

  err(_ctx: RequestContext): any {
    return this.message || "Unknown Error";
  }

  meta(_ctx: RequestContext): any {
    return null;
  }
}

export * from "./auth.errors";
export * from "./common.errors";
