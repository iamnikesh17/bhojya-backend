import { SetMetadata } from "@nestjs/common";
import { RESPONSE_DTO_KEY } from "../constants";
export const ValidateResponse = (dto: any) =>
  SetMetadata(RESPONSE_DTO_KEY, dto);
