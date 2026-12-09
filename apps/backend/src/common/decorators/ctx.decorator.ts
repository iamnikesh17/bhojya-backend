import { ExecutionContext, Logger, createParamDecorator } from "@nestjs/common";
import { NotAuthorizedException } from "../errors";
import { RequestContext } from "../request-context";

export const Ctx = createParamDecorator(
  (type: "user" | undefined, context: ExecutionContext) => {
    const reqCtx = new RequestContext(context);
    if (type) {
      if (!reqCtx.data) {
        Logger.error("No token data in request context", "Ctx");
        throw new NotAuthorizedException();
      }
    }
    return reqCtx;
  },
);
