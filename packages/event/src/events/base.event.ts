import { DeepPartial } from "@repo/core";

export abstract class BaseEvent {
  public readonly createdAt: Date;
  protected constructor(input?: DeepPartial<BaseEvent>) {
    this.createdAt = new Date();
    if (input) {
      for (const [key, d] of Object.entries(
        Object.getOwnPropertyDescriptors(input),
      )) {
        if (d.get && !d.set) continue;
        (this as any)[key] = d.value;
      }
    }
  }
}
