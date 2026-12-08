import { Logger as NestLogger } from "@nestjs/common";
import { Logger as NestJSPinoLogger } from "nestjs-pino";
import { LoggerModuleOptions } from "./interfaces";
import { ContextStore } from "./store";

type Bindings = Record<string, any> | string;

export interface LogEntry {
  [key: string]: any;
  err?: Error | string;
}

export class RxLogger {
  private static internalLogger: NestJSPinoLogger;

  private static options: LoggerModuleOptions;

  private readonly fallbackLogger = new NestLogger();

  constructor(private moduleName?: string) {}

  static init(
    logger: NestJSPinoLogger,
    options: LoggerModuleOptions = {},
  ): void {
    if (!RxLogger.internalLogger) {
      RxLogger.internalLogger = logger;
    }
    RxLogger.options = options;
  }

  static updateContext(context: Record<string, any>): void {
    ContextStore.updateContext(context);
  }

  static getContext(): Record<string, any> {
    return ContextStore.getContext();
  }

  log(message: string, bindings?: Bindings) {
    this.callInternalLogger("log", message, bindings ?? {});
  }

  debug(message: string, bindings?: Bindings) {
    this.callInternalLogger("debug", message, bindings ?? {});
  }

  verbose(message: string, bindings?: Bindings) {
    this.callInternalLogger("verbose", message, bindings ?? {});
  }

  warn(message: string, bindings?: Bindings) {
    this.callInternalLogger("warn", message, bindings ?? {});
  }

  fatal(message: string, bindings?: Bindings) {
    this.callInternalLogger("fatal", message, bindings ?? {});
  }

  error(message: string): void;

  error(message: string, error: Error): void;

  error(message: string, bindings: Bindings): void;

  error(message: string, error: Error, bindings: Bindings): void;

  error(
    message: string,
    errorOrBindings?: Error | Bindings,
    bindings?: Bindings,
  ): void {
    let error: Error | string;
    const adaptedBindings = {};

    if (errorOrBindings instanceof Error) {
      error = errorOrBindings;
      if (bindings) {
        Object.assign(
          adaptedBindings,
          typeof bindings === "string" ? { component: bindings } : bindings,
        );
      }
    } else {
      if (typeof errorOrBindings === "string") {
        error = errorOrBindings;
      } else {
        error = message;
        Object.assign(adaptedBindings, errorOrBindings);
      }
    }

    this.callInternalLogger("error", message, adaptedBindings, error);
  }

  private callInternalLogger(
    level: "log" | "warn" | "debug" | "verbose" | "fatal" | "error",
    message: string,
    bindings: Bindings,
    error?: Error | string,
  ) {
    if (
      typeof bindings === "string" &&
      RxLogger.options?.ignoreContexts?.includes(bindings)
    ) {
      return;
    }

    const logObject = this.createLogEntry(bindings, error);
    const logger = RxLogger.internalLogger ?? this.fallbackLogger;

    return logger[level](logObject, ...[message, this.moduleName]);
  }

  private createLogEntry(
    bindings?: Bindings,
    error?: Error | string,
  ): LogEntry {
    const storeContext = ContextStore.getContext();
    const logEntry: LogEntry = {
      ...storeContext,
      ...(typeof bindings === "string" ? { component: bindings } : bindings),
      ...(error && { err: error }),
    };

    return logEntry;
  }
}
