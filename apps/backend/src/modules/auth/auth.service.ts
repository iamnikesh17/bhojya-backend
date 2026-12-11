import { RequestContext } from "@/common/request-context";
import { Injectable, Logger } from "@nestjs/common";
import { ConnectionService } from "@repo/db";
import { RegisterRequestDTO, VerifyRequestDTO } from "./auth.dto";
import { UserService } from "../user/user.service";
import {
  EntityNotFoundException,
  InvalidOtpException,
  OtpExpiredException,
  UserAlreadyExistsException,
} from "@/common/errors";
import { generateOtp } from "@/common/utils/generateOtp";
import { CacheService } from "@/common/cache.service";
import { ConfigService } from "@nestjs/config";
import { AppConfig } from "@/common/config";
import { MailService } from "../mail/mail.service";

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
}
