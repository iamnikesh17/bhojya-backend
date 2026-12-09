import { HttpStatus } from "@nestjs/common";
import { ValidationError } from "class-validator";
import { BaseException } from "./index";
import { RequestContext } from "../request-context";

export type CommonErrorCode = "ERR-0001" | "ERR-0002" | "ERR-0004";

export class EntityNotFoundException extends BaseException<CommonErrorCode> {
  constructor(private entity = "Resource") {
    super({ status: HttpStatus.NOT_FOUND, errorCode: "ERR-0001" });
  }
  err(ctx: RequestContext): string {
    return ctx.translate("error.common.entity_not_found");
  }
}

export class ValidationException extends BaseException<CommonErrorCode> {
  constructor(private errors: ValidationError[]) {
    super({ status: HttpStatus.NOT_ACCEPTABLE, errorCode: "ERR-0002" });
  }
  err(ctx: RequestContext): string {
    return ctx.translate("error.common.validation");
  }
  meta(): Record<string, string[]> {
    const out: Record<string, string[]> = {};
    for (const e of this.errors)
      out[e.property] = Object.values(e.constraints ?? {});
    return out;
  }
}

export class AccessDeniedException extends BaseException<CommonErrorCode> {
  constructor() {
    super({ status: HttpStatus.FORBIDDEN, errorCode: "ERR-0004" });
  }
  err(ctx: RequestContext): string {
    return ctx.translate("error.common.access_denied");
  }
}
