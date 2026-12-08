import { UseInterceptors, applyDecorators } from "@nestjs/common";
import { TransactionInterceptor } from "../services/transaction.interceptor";

export const Transaction = () =>
  applyDecorators(UseInterceptors(TransactionInterceptor));
