import { Body, Controller, Get, Post, Res } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { AuthService } from "./auth.service";
import { Ctx, Public, ValidateResponse } from "@/common/decorators";
import { RequestContext } from "@/common/request-context";
import {
  LoginRequestDTO,
  LoginResponseDTO,
  LogoutResponseDTO,
  MeResponseDTO,
  RegisterRequestDTO,
  RegisterResponseDTO,
  VerifyRequestDTO,
  VerifyResponseDTO,
} from "./auth.dto";
import { Transaction } from "@repo/db";
import { Response } from "express";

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

  /**
   *User login
   */
  @Public()
  @Post("login")
  @ValidateResponse(LoginResponseDTO)
  async login(
    @Ctx() ctx: RequestContext,
    @Body() body: LoginRequestDTO,
    @Res({ passthrough: true }) res: Response,
  ): Promise<LoginResponseDTO> {
    const { user, token } = await this.authService.login(ctx, body);
    res.cookie("access_token", token, {
      httpOnly: true,
      secure: false,
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
    return {
      message: ctx.translate("success.login"),
      data: { id: user.id, email: user.email, name: user.name },
    };
  }

  @Public()
  @Post("logout")
  @ValidateResponse(LogoutResponseDTO)
  logout(
    @Ctx() ctx: RequestContext,
    @Res({ passthrough: true }) res: Response,
  ): LogoutResponseDTO {
    res.clearCookie("access_token");
    return { message: ctx.translate("success.logout") };
  }

  /** The currently logged-in user. */
  @Get("me")
  @ValidateResponse(MeResponseDTO)
  async me(@Ctx("user") ctx: RequestContext): Promise<MeResponseDTO> {
    const user = await this.authService.me(ctx);
    return {
      message: ctx.translate("success.entity_fetched", {
        args: { entity: "User" },
      }),
      data: {
        id: user.id,
        email: user.email,
        name: user.name,
        isVerified: user.isVerified,
      },
    };
  }
}
