import { Injectable } from "@nestjs/common";
import { MailerService } from "@nestjs-modules/mailer";
import { compile } from "handlebars";

const OTP_TEMPLATE = `
<div style="font-family: sans-serif; max-width: 480px; margin: 0 auto;">
  <h2>Verify your email</h2>
  <p>Hi {{name}},</p>
  <p>Your verification code is:</p>
  <p style="font-size: 28px; font-weight: 700; letter-spacing: 4px;">{{otp}}</p>
  <p>This code expires in 2 minutes.</p>
</div>`;

@Injectable()
export class MailService {
  private renderOtp = compile(OTP_TEMPLATE);
  constructor(private mailer: MailerService) {}

  sendLoginOtp(to: string, name: string, otp: string) {
    const html = this.renderOtp({ name, otp });
    return this.mailer.sendMail({
      to,
      subject: "Your verification code",
      html,
    });
  }
}
