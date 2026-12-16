import { NestedDTO, Optional, Transformer, Trim } from "@/common/decorators";
import {
  PaginationParamDTO,
  PaginationResponseDTO,
  SearchParamDTO,
} from "@/common/dto";
import { IntersectionType } from "@nestjs/mapped-types";
import {
  IsBoolean,
  IsNumber,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
} from "class-validator";

export class CategoryIdParamDTO {
  @IsUUID() categoryId: string;
}

export class ItemIdParamDTO {
  @IsUUID()
  itemId: string;
}

export class ListItemQueryDTO extends IntersectionType(
  PaginationParamDTO,
  SearchParamDTO,
) {
  @IsBoolean()
  @Transformer("boolean")
  @Optional()
  isAvailable?: boolean;
}

export class CreateItemRequestDTO {
  @IsString()
  @Trim()
  @MaxLength(120)
  name: string;

  @IsString()
  @Trim()
  @Optional()
  description?: string;

  @IsNumber()
  @Min(0)
  @Max(100_000_000)
  price: number;

  @IsBoolean()
  @Optional()
  isAvailable?: boolean;
}

export class UpdateItemRequestDTO {
  @IsString()
  @Trim()
  @MaxLength(120)
  @Optional()
  name?: string;

  @IsString()
  @Trim()
  @Optional()
  description?: string;

  @IsNumber()
  @Min(0)
  @Max(100_000_000)
  @Optional()
  price?: number;

  @IsBoolean()
  @Optional()
  isAvailable?: boolean;
}

class ItemDTO {
  @IsString()
  id: string;

  @IsString()
  name: string;

  @IsString()
  @Optional()
  description: string | null;

  @IsNumber()
  price: number;

  @IsBoolean()
  isAvailable: boolean;

  @IsString()
  @Optional()
  imageUrl: string | null;

  @IsString()
  categoryId: string;
}

export class ItemResponseDTO {
  @IsString()
  message: string;

  @NestedDTO(ItemDTO)
  data: ItemDTO;
}

export class ListItemResponseDTO {
  @IsString()
  message: string;

  @NestedDTO(ItemDTO, { isArray: true })
  data: ItemDTO[];

  @NestedDTO(PaginationResponseDTO)
  pagination: PaginationResponseDTO;
}
