import { RequestContext } from "@/common/request-context";
import { Injectable, Logger } from "@nestjs/common";
import { ConnectionService } from "@repo/db";
import {
  LoginRequestDTO,
  RegisterRequestDTO,
  VerifyRequestDTO,
} from "./auth.dto";
import { UserService } from "../user/user.service";
import {
  EmailNotVerifiedException,
  EntityNotFoundException,
  InvalidCredentialsException,
  InvalidOtpException,
  OtpExpiredException,
  UserAlreadyExistsException,
} from "@/common/errors";
import { generateOtp } from "@/common/utils/generateOtp";
import { CacheService } from "@/common/cache.service";
import { ConfigService } from "@nestjs/config";
import { AppConfig } from "@/common/config";
import { MailService } from "../mail/mail.service";
import { compare } from "bcryptjs";
import { UserPayload } from "@/types/jwt";
import { randomUUID } from "crypto";
import { signPayload } from "@repo/core";

@Injectable()
export class AuthService {
  constructor(
    private connection: ConnectionService,
    private userService: UserService,
    private cacheService: CacheService,
    private configService: ConfigService<AppConfig, true>,
    private mailService: MailService,
  ) {}

  async register(ctx: RequestContext, body: RegisterRequestDTO) {
    const bypassOtp = this.configService.get("apiOptions.bypassOtp", {
      infer: true,
    });
    const emailAlreadyExists = await this.userService.findByEmail(
      ctx,
      body.email,
    );

    if (emailAlreadyExists) {
      throw new UserAlreadyExistsException();
    }

    const user = await this.userService.createUser(ctx, body);

    const otp = generateOtp();

    await this.cacheService.set(
      "otp",
      { email: user.email },
      otp,
      2 * 60 * 1000,
    );

    if (bypassOtp === "__dangerously_true__") {
      Logger.warn(`Bypassing OTP verification for email: ${user.email}`);
    } else {
      await this.mailService.sendLoginOtp(user.email, user.name, otp);
    }

    return user;
  }

  async verify(ctx: RequestContext, body: VerifyRequestDTO) {
    const cachedOtp = await this.cacheService.get("otp", { email: body.email });

    if (!cachedOtp) {
      throw new OtpExpiredException();
    }

    if (cachedOtp !== body.otp) {
      throw new InvalidOtpException();
    }

    const user = await this.userService.verifyUser(ctx, body.email);

    if (!user) {
      throw new EntityNotFoundException("User");
    }

    await this.cacheService.delete("otp", { email: body.email });

    return user;
  }

  async login(ctx: RequestContext, body: LoginRequestDTO) {
    const user = await this.userService.findByEmail(ctx, body.email);

    if (!user) {
      throw new InvalidCredentialsException();
    }

    const comparePassword = await compare(body.password, user.password);

    if (!comparePassword) {
      throw new InvalidCredentialsException();
    }

    if (!user.isVerified) {
      throw new EmailNotVerifiedException();
    }

    const payload: Omit<UserPayload, "iat" | "exp"> = {
      userId: user.id,
      sessionId: randomUUID(),
      type: "user",
    };

    const token = signPayload(
      payload,
      this.configService.get("apiOptions.jwtSecret", { infer: true }),
      {
        expiresIn: "7d",
      },
    );

    return { user, token };
  }

  async me(ctx: RequestContext) {
    const user = await this.userService.findById(ctx, ctx.data.userId);
    if (!user) throw new EntityNotFoundException("User");
    return user;
  }
}
