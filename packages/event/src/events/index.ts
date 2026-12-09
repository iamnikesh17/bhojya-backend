export * from "./base.event";

/**
 * Each domain's event map merges in here as it's built.
 * Phase 7 adds the order events:
 *   import { OrderEventsMap, OrderEvents } from './order'
 *   export type AllEventsMap = OrderEventsMap
 *   export type AllEvents = OrderEvents
 */
// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export type AllEventsMap = {};
export type AllEvents = never;
