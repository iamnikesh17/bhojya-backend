export interface CacheTypes {
  [key: string]: { params: Record<string, string>; data: any };
}

export type CacheParamType<
  P extends CacheTypes,
  T extends keyof P,
> = P[T]["params"];

export type CacheDataType<
  P extends CacheTypes,
  T extends keyof P,
> = P[T]["data"];
