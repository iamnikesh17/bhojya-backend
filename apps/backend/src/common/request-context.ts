import { CoreRequestContext } from "@repo/core";
import { AuthPayload } from "../types/jwt";

export class RequestContext extends CoreRequestContext<AuthPayload> {}
