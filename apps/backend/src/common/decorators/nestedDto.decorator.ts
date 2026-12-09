import { applyDecorators } from "@nestjs/common";
import { ClassConstructor, Type } from "class-transformer";
import { IsArray, IsObject, IsOptional, ValidateNested } from "class-validator";

type NestedDTOOptions = {
  optional?: boolean;
  isArray?: boolean;
};

export const NestedDTO = (
  dto: ClassConstructor<unknown>,
  options?: NestedDTOOptions,
) => {
  const decorators = [
    ValidateNested({ each: options?.isArray }),
    Type(() => dto),
    options?.isArray ? IsArray() : IsObject(),
  ];

  if (options?.optional) {
    decorators.unshift(IsOptional());
  }

  return applyDecorators(...decorators);
};
