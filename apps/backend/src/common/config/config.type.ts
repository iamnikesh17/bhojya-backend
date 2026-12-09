import { Type } from "class-transformer";
import { IsBoolean, IsNumber, IsString, ValidateNested } from "class-validator";
import { Transformer } from "../decorators";

class ApiOptions {
  @IsString()
  host: string;

  @IsNumber() @Transformer("number") port: number;
  @IsString() jwtSecret: string;
  @IsBoolean() @Transformer("boolean") validateResponse: boolean;
  @IsString() env: string;
}
class DatabaseConfig {
  @IsString() url: string;
  @IsBoolean() @Transformer("boolean") logging: boolean;
  @IsBoolean() @Transformer("boolean") ssl: boolean;
  @IsBoolean() synchronize: boolean;
}
class RedisConfig {
  @IsString() cacheUrl: string;
  @IsString() socketUrl: string;
}
class EmailConfig {
  @IsString() host: string;
  @IsNumber() @Transformer("number") port: number;
  @IsString() user: string;
  @IsString() password: string;
  @IsString() senderMail: string;
}
class MessageQueueConfig {
  @IsString({ each: true }) urls: string[];
  @IsString() activityQueueName: string;
}

export class AppConfig {
  @ValidateNested() @Type(() => ApiOptions) apiOptions: ApiOptions;
  @ValidateNested() @Type(() => DatabaseConfig) database: DatabaseConfig;
  @ValidateNested() @Type(() => RedisConfig) redis: RedisConfig;
  @ValidateNested() @Type(() => EmailConfig) email: EmailConfig;
  @ValidateNested()
  @Type(() => MessageQueueConfig)
  messageQueue: MessageQueueConfig;
}
