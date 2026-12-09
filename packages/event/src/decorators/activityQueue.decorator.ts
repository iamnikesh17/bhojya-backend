import { Inject } from "@nestjs/common";
import { ACTIVITY_QUEUE } from "../constants";
export const ActivityQueue = () => Inject(ACTIVITY_QUEUE);
