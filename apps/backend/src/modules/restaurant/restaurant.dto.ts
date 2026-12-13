import { EnumProperty, NestedDTO, Optional, Trim } from "@/common/decorators";
import { RestaurantRole } from "@repo/db";
import { IsEmail, IsString, IsUUID, MaxLength } from "class-validator";

export class RestaurantIdParamDTO {
  @IsString()
  restaurantId: string;
}

export class CreateRestaurantRequestDTO {
  @IsString()
  @Trim()
  @MaxLength(120)
  name: string;

  @IsString()
  @Trim()
  @Optional()
  address?: string;

  @IsString()
  @Trim()
  @Optional()
  phone?: string;

  @IsString()
  @Trim()
  @Optional()
  currency?: string;
}

export class AddMemberRequestDTO {
  @IsEmail()
  @Trim()
  email: string;

  @EnumProperty(RestaurantRole)
  role: RestaurantRole;
}

class RestaurantDTO {
  @IsString()
  id: string;

  @IsString()
  name: string;

  @IsString()
  @Optional()
  address: string | null;

  @IsString()
  currency: string;

  @IsString()
  @Optional()
  phone: string | null;
}

class MemberDTO {
  @IsString()
  id: string;

  @IsString()
  userId: string;

  @EnumProperty(RestaurantRole)
  role: RestaurantRole;
}

export class RestaurantResponseDTO {
  @IsString()
  message: string;

  @NestedDTO(RestaurantDTO)
  data: RestaurantDTO;
}

export class ListRestaurantResponseDTO {
  @IsString()
  message: string;

  @NestedDTO(RestaurantDTO, { isArray: true })
  data: RestaurantDTO[];
}

export class MemberResponseDTO {
  @IsString()
  message: string;

  @NestedDTO(MemberDTO)
  data: MemberDTO;
}
