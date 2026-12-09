import { Injectable, Optional } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { CoreRequestContext } from "@repo/core";
import { ActivityQueue } from "./decorators";
import { AllEventsMap } from "./events";
import { RestaurantGateway } from "./gateways/restaurant.gateway";
import { RmqPayload } from "./parsers";

// Phase 7 fills these arrays with order event names.
const restaurantSocketEvents: (keyof AllEventsMap)[] = [];
const activityQueueEvents: (keyof AllEventsMap)[] = [];

@Injectable()
export class EventService {
  constructor(
    private restaurantGateway: RestaurantGateway,
    @ActivityQueue() @Optional() private activityQueue: ClientProxy | null,
  ) {}

  emit<Ev extends keyof AllEventsMap>(
    ctx: CoreRequestContext,
    event: Ev,
    payload: AllEventsMap[Ev],
  ) {
    if (restaurantSocketEvents.includes(event)) {
      ctx.cb.push(() =>
        this.restaurantGateway.emitToRestaurant(
          (payload as any).restaurantId,
          event as string,
          payload,
        ),
      );
    }
    if (this.activityQueue && activityQueueEvents.includes(event)) {
      ctx.cb.push(() => {
        this.activityQueue!.emit(
          event as string,
          new RmqPayload(payload, undefined, {
            pattern: event,
            rxCorrelationId: ctx.correlationId,
          }),
        ).subscribe({ error: (e) => console.error("QUEUE EMIT FAILED", e) });
      });
    }
  }
}
