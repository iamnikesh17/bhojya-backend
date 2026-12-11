import { NestedDTO, Transformer, Trim } from "@/common/decorators";
import { IsBoolean, IsEmail, IsString, MinLength } from "class-validator";

export class RegisterRequestDTO {
  @IsEmail()
  @Trim()
  email: string;

  @IsString()
  @Trim()
  name: string;

  @IsString()
  @MinLength(8)
  password: string;
}

export class VerifyRequestDTO {
  @IsEmail()
  @Trim()
  email: string;

  @IsString()
  @Trim()
  otp: string;
}

class RegisterUserDTO {
  @IsString()
  id: string;

  @IsString()
  email: string;

  @IsString()
  name: string;
}

class VerifyUserDTO {
  @IsString()
  id: string;

  @IsString()
  email: string;

  @IsBoolean()
  isVerified: boolean;
}

export class RegisterResponseDTO {
  @IsString()
  message: string;

  @NestedDTO(RegisterUserDTO)
  data: RegisterUserDTO;
}

export class VerifyResponseDTO {
  @IsString()
  message: string;

  @NestedDTO(VerifyUserDTO)
  data: VerifyUserDTO;
}
