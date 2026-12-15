import { NestedDTO, Optional, Trim } from "@/common/decorators";
import {
  IsBoolean,
  IsNumber,
  IsString,
  IsUUID,
  MaxLength,
  Min,
} from "class-validator";

export class RestaurantIdParamDTO {
  @IsUUID()
  restaurantId: string;
}

export class CategoryIdParamDTO {
  @IsUUID()
  categoryId: string;
}

export class CreateCategoryRequestDTO {
  @IsString()
  @Trim()
  @MaxLength(80)
  name: string;

  @IsNumber()
  @Min(0)
  @Optional()
  sortOrder?: number;

  @IsBoolean()
  @Optional()
  isActive?: boolean;
}

export class UpdateCategoryRequestDTO {
  @IsString()
  @Trim()
  @MaxLength(80)
  @Optional()
  name?: string;

  @IsNumber()
  @Min(0)
  @Optional()
  sortOrder?: number;

  @IsBoolean()
  @Optional()
  isActive?: boolean;
}

class CategoryDTO {
  @IsString()
  id: string;

  @IsString()
  name: string;

  @IsNumber()
  sortOrder: number;

  @IsBoolean()
  isActive: boolean;
}

export class CreateCategoryResponseDTO {
  @IsString()
  message: string;

  @NestedDTO(CategoryDTO)
  data: CategoryDTO;
}

export class CategoryListResponseDTO {
  @IsString()
  message: string;

  @NestedDTO(CategoryDTO, { isArray: true })
  data: CategoryDTO[];
}
