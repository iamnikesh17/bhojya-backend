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

export class LoginRequestDTO {
  @IsEmail()
  @Trim()
  email: string;

  @IsString()
  password: string;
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

class MeUserDTO {
  @IsString()
  id: string;

  @IsString()
  email: string;

  @IsString()
  name: string;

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

export class LoginResponseDTO {
  @IsString()
  message: string;

  @NestedDTO(RegisterUserDTO)
  data: RegisterUserDTO;
}

export class LogoutResponseDTO {
  @IsString()
  message: string;
}

export class MeResponseDTO {
  @IsString()
  message: string;

  @NestedDTO(MeUserDTO)
  data: MeUserDTO;
}
