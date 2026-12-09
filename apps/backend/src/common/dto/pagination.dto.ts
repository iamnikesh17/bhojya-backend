import { Transform } from "class-transformer";
import { IsNumber, IsString, Min } from "class-validator";
import { Optional, Trim } from "../decorators";

export class PaginationParamDTO {
  @Transform(({ value }) => (value ? Number(value) : undefined))
  @IsNumber()
  @Min(0)
  @Optional()
  take: number | undefined;

  @Transform(({ value }) => (value ? Number(value) : undefined))
  @IsNumber()
  @Min(0)
  @Optional()
  page: number | undefined;
}

export class SearchParamDTO {
  @IsString()
  @Trim()
  @Optional()
  query?: string;
}

export class PaginationResponseDTO {
  @IsNumber()
  @Optional()
  previousPage: number | null;

  @IsNumber()
  @Optional()
  nextPage: number | null;

  @IsNumber()
  total: number;

  @IsNumber()
  count: number;
}
