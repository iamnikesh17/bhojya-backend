import { Inject, Injectable } from "@nestjs/common";
import Keyv from "keyv";
import { CACHE_INSTANCE } from "./constants";
import { CacheDataType, CacheParamType, CacheTypes } from "./types";

@Injectable()
// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export class CacheService<P extends CacheTypes = {}> {
  constructor(@Inject(CACHE_INSTANCE) private keyv: Keyv) {}

  get<T extends keyof P>(
    key: T,
    params: CacheParamType<P, T>,
  ): Promise<CacheDataType<P, T> | undefined> {
    const serializedKey = this.serialize(key, params);

    return this.keyv.get(serializedKey);
  }

  set<T extends keyof P>(
    key: T,
    params: CacheParamType<P, T>,
    data: CacheDataType<P, T>,
    ttl?: number,
  ): Promise<boolean> {
    const serializedKey = this.serialize(key, params);

    return this.keyv.set(serializedKey, data, ttl);
  }

  delete<T extends keyof P>(
    key: T,
    params: CacheParamType<P, T>,
  ): Promise<boolean> {
    const serializedKey = this.serialize(key, params);

    return this.keyv.delete(serializedKey);
  }

  private serialize(
    key: string | number | symbol,
    params: Record<string, string>,
  ): string {
    const keyStr = key.toString();

    return (
      keyStr +
      "?" +
      Object.keys(params)
        .sort((a, b) => a.localeCompare(b))
        .map((k) => `${k}=${encodeURIComponent(params[k])}`)
        .join("&")
    );
  }
}
