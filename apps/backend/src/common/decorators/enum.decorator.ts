// apps/backend/src/common/decorators/enum.decorator.ts
import { applyDecorators } from "@nestjs/common";
import { IsEnum, IsOptional } from "class-validator";

export const EnumProperty = (
  enumType: object,
  options?: { optional?: boolean },
) => {
  const decorators = [IsEnum(enumType)];
  if (options?.optional) decorators.unshift(IsOptional());
  return applyDecorators(...decorators);
};
