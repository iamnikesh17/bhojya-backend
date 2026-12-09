import { HttpStatus } from "@nestjs/common";
import { BaseException } from "./index";
import { RequestContext } from "../request-context";

export type AuthErrorCode =
  | "ERR-0100"
  | "ERR-0101"
  | "ERR-0102"
  | "ERR-0103"
  | "ERR-0104"
  | "ERR-0105"
  | "ERR-0106";

export class NotAuthorizedException extends BaseException<AuthErrorCode> {
  constructor() {
    super({ status: HttpStatus.UNAUTHORIZED, errorCode: "ERR-0100" });
  }
  err(ctx: RequestContext) {
    return ctx.translate("error.auth.unauthorized");
  }
}
export class UserAlreadyExistsException extends BaseException<AuthErrorCode> {
  constructor() {
    super({ status: HttpStatus.CONFLICT, errorCode: "ERR-0101" });
  }
  err(ctx: RequestContext) {
    return ctx.translate("error.auth.user_already_exists");
  }
}
export class InvalidOtpException extends BaseException<AuthErrorCode> {
  constructor() {
    super({ status: HttpStatus.BAD_REQUEST, errorCode: "ERR-0102" });
  }
  err(ctx: RequestContext) {
    return ctx.translate("error.auth.invalid_otp");
  }
}
export class OtpExpiredException extends BaseException<AuthErrorCode> {
  constructor() {
    super({ status: HttpStatus.BAD_REQUEST, errorCode: "ERR-0103" });
  }
  err(ctx: RequestContext) {
    return ctx.translate("error.auth.otp_expired");
  }
}
export class InvalidCredentialsException extends BaseException<AuthErrorCode> {
  constructor() {
    super({ status: HttpStatus.UNAUTHORIZED, errorCode: "ERR-0104" });
  }
  err(ctx: RequestContext) {
    return ctx.translate("error.auth.invalid_credentials");
  }
}
export class EmailNotVerifiedException extends BaseException<AuthErrorCode> {
  constructor() {
    super({ status: HttpStatus.FORBIDDEN, errorCode: "ERR-0105" });
  }
  err(ctx: RequestContext) {
    return ctx.translate("error.auth.email_not_verified");
  }
}
export class InsufficientPermissionException extends BaseException<AuthErrorCode> {
  constructor() {
    super({ status: HttpStatus.FORBIDDEN, errorCode: "ERR-0106" });
  }
  err(ctx: RequestContext) {
    return ctx.translate("error.auth.insufficient_permission");
  }
}
