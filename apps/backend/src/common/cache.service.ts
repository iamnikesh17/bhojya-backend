import { CacheService as CoreCacheService } from "@repo/cache";
import { CacheTypes } from "../types/cache";

export class CacheService extends CoreCacheService<CacheTypes> {}
