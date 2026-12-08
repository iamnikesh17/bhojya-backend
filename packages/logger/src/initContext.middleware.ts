import { Injectable, NestMiddleware } from "@nestjs/common";
import { runWithCtx } from "./store";

@Injectable()
export class InitContextMiddleware implements NestMiddleware {
  use(_req: unknown, _res: unknown, next: () => void) {
    runWithCtx(next, {});
  }
}
