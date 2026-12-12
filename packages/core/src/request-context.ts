import { ExecutionContext } from "@nestjs/common";
import { randomUUID } from "crypto";
import { REQUEST_CONTEXT_KEY } from "./constants";

const TRANSLATIONS: Record<string, string> = {
  "error.common.unknown": "An unexpected error occurred",
  "error.common.entity_not_found": "The requested resource was not found",
  "error.common.validation": "Validation error occured",
  "error.common.access_denied": "You do not have access to this resource",
  "error.auth.unauthorized": "You are not authorized",
  "error.auth.user_already_exists": "A user with this email already exists",
  "error.auth.invalid_otp": "The code you entered is incorrect",
  "error.auth.otp_expired": "This code has expired, please request a new one",
  "error.auth.invalid_credentials": "Invalid email or password",
  "error.auth.email_not_verified": "Please verify your email first",
  "error.auth.insufficient_permission":
    "You do not have permission to perform this action",
  "success.user_registered": "Registration successful",
  "success.otp_verified": "Your email has been verified",
  "success.login": "Logged in successfully",
  "success.logout": "Logged out successfully",
  "success.entity_created": "Created successfully",
  "success.entity_fetched": "Fetched successfully",
  "success.entity_updated": "Updated successfully",
  "success.entity_deleted": "Deleted successfully",
};

export class CoreRequestContext<AuthPayload = any> {
  private _req: any;
  public readonly correlationId: string;
  public data: AuthPayload;
  public cb: (() => void | Promise<void>)[] = [];

  constructor(context: ExecutionContext) {
    const type = context.getType(); // 'http' | 'rpc' | 'ws'
    const req =
      type === "http" ? context.switchToHttp().getRequest() : undefined;

    if (req) {
      const existing = req[REQUEST_CONTEXT_KEY];
      if (existing) return existing;
      this._req = req;
      this.data = req.user;
      req[REQUEST_CONTEXT_KEY] = this;
    }

    this.correlationId = randomUUID();
  }

  get req() {
    return this._req;
  }

  clearCallback() {
    this.cb = [];
  }

  translate(key: string, _options?: { args?: Record<string, any> }): string {
    return TRANSLATIONS[key] ?? key;
  }
}
