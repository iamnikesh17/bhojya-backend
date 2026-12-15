/* eslint-disable @typescript-eslint/naming-convention */
import { FindOneOptions, ObjectType } from "typeorm";

export const DIFF_VALUE_TRANSFORMER = "__DIFF_VALUE_TRANSFORMER__";
export const DIFF_KEY_TRANSFORMER = "__DIFF_KEY_TRANSFORMER__";

export type PrimitiveType = string | number | boolean | null | undefined;

export type DiffValueTransformerProp<T> =
  | { type: "currency" }
  | { type: "fixed"; value: PrimitiveType }
  | { type: "transform"; fn: (value: PrimitiveType) => PrimitiveType }
  | {
      type: "relation";
      entity: () => ObjectType<T>;
      findOptions?: FindOneOptions<T>;
      property: keyof T | ((entity: T) => string);
    };

export function DiffValueTransformer<T>(
  prop: DiffValueTransformerProp<T>,
): PropertyDecorator {
  return function (target: object, propertyKey: string | symbol) {
    Reflect.defineMetadata(
      `${DIFF_VALUE_TRANSFORMER}${propertyKey.toString()}`,
      prop,
      target,
    );
  };
}

export type DiffKeyTransformerProp =
  { type: "fixed"; value: string } | { type: "disabled" };

export function DiffKeyTransformer(
  prop: DiffKeyTransformerProp,
): PropertyDecorator {
  return function (target: object, propertyKey: string | symbol) {
    Reflect.defineMetadata(
      `${DIFF_KEY_TRANSFORMER}${propertyKey.toString()}`,
      prop,
      target,
    );
  };
}
