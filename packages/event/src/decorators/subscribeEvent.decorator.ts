import { EventPattern } from "@nestjs/microservices";
import { AllEventsMap } from "../events";
export const SubscribeEvent = (event: keyof AllEventsMap) =>
  EventPattern(event as string);
