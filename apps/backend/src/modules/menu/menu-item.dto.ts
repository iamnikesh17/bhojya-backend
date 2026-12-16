import { NestedDTO, Optional, Trim } from "@/common/decorators";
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
