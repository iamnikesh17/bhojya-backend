import { Body, Controller, Post } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { AuthService } from "./auth.service";
import { Ctx, Public, ValidateResponse } from "@/common/decorators";
import { RequestContext } from "@/common/request-context";
import {
  RegisterRequestDTO,
  RegisterResponseDTO,
  VerifyRequestDTO,
  VerifyResponseDTO,
} from "./auth.dto";
import { Transaction } from "@repo/db";

@ApiTags("auth")
@Controller("auth")
export class AuthController {
  constructor(private authService: AuthService) {}

  /**
   * Register a new user
   */
  @Public()
  @Post("register")
  @Transaction()
  @ValidateResponse(RegisterResponseDTO)
  async register(
    @Ctx() ctx: RequestContext,
    @Body() body: RegisterRequestDTO,
  ): Promise<RegisterResponseDTO> {
    const user = await this.authService.register(ctx, body);

    return {
      message: ctx.translate("success.user_registered"),
      data: {
        id: user.id,
        email: user.email,
        name: user.name,
      },
    };
  }

  /**
   * Verify an email with its OTP
   */
  @Public()
  @Post("verify")
  @Transaction()
  @ValidateResponse(VerifyResponseDTO)
  async verify(
    @Ctx() ctx: RequestContext,
    @Body() body: VerifyRequestDTO,
  ): Promise<VerifyResponseDTO> {
    const user = await this.authService.verify(ctx, body);

    return {
      message: ctx.translate("success.otp_verified"),
      data: {
        id: user.id,
        email: user.email,
        isVerified: user.isVerified,
      },
    };
  }
}
