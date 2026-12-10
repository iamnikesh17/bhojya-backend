import { Module } from "@nestjs/common";
import { MailerModule } from "@nestjs-modules/mailer";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { AppConfig } from "../../common/config";
import { MailService } from "./mail.service";

@Module({
  imports: [
    MailerModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService<AppConfig, true>) => {
        const email = config.get("email", { infer: true });
        return {
          transport: {
            host: email.host,
            port: email.port,
            secure: true,
            auth: { user: email.user, pass: email.password },
          },
          defaults: { from: email.senderMail },
        };
      },
    }),
  ],
  providers: [MailService],
  exports: [MailService],
})
export class MailModule {}
