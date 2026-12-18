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

export class ModifierOptionInputDTO {
  @IsString()
  @Trim()
  @MaxLength(80)
  name: string;

  @IsNumber()
  @Min(-100_000_000)
  priceDelta: number;
}

export class ModifierGroupInputDTO {
  @IsString()
  @Trim()
  @MaxLength(80)
  name: string;

  @IsBoolean()
  required: boolean;

  @IsNumber()
  @Min(0)
  minSelect: number;

  @IsNumber()
  @Min(1)
  maxSelect: number;

  @NestedDTO(ModifierOptionInputDTO, { isArray: true })
  options: ModifierOptionInputDTO[];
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

  @IsString()
  @Trim()
  @Optional()
  imageUrl?: string;

  @IsString()
  @Trim()
  @Optional()
  imagePublicId?: string;

  @IsBoolean()
  @Optional()
  isAvailable?: boolean;

  @NestedDTO(ModifierGroupInputDTO, { isArray: true })
  @Optional()
  modifierGroups?: ModifierGroupInputDTO[];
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

  @IsString()
  @Trim()
  @Optional()
  imageUrl?: string;

  @IsString()
  @Trim()
  @Optional()
  imagePublicId?: string;

  @NestedDTO(ModifierGroupInputDTO, { isArray: true })
  @Optional()
  modifierGroups?: ModifierGroupInputDTO[];
}

class ModifierOptionDTO {
  @IsString()
  id: string;

  @IsString()
  name: string;

  @IsNumber()
  priceDelta: number;
}
class ModifierGroupDTO {
  @IsString()
  id: string;

  @IsString()
  name: string;

  @IsBoolean()
  required: boolean;

  @IsNumber()
  minSelect: number;

  @IsNumber()
  maxSelect: number;

  @NestedDTO(ModifierOptionDTO, { isArray: true }) options: ModifierOptionDTO[];
}

class UploadSignatureDTO {
  @IsString()
  signature: string;

  @IsNumber()
  timestamp: number;

  @IsString()
  apiKey: string;

  @IsString()
  cloudName: string;

  @IsString()
  folder: string;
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
  @Optional()
  imagePublicId: string | null;

  @IsString()
  categoryId: string;

  @NestedDTO(ModifierGroupDTO, { isArray: true }) @Optional() modifierGroups:
    ModifierGroupDTO[] | null;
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

export class UploadSignatureResponseDTO {
  @IsString()
  message: string;

  @NestedDTO(UploadSignatureDTO) data: UploadSignatureDTO;
}

class UploadResultDTO {
  @IsString() url: string;
  @IsString() publicId: string;
}
export class UploadResultResponseDTO {
  @IsString() message: string;
  @NestedDTO(UploadResultDTO) data: UploadResultDTO;
}
