import {
  ReadPacket,
  RmqRecordOptions,
  Serializer,
} from "@nestjs/microservices";
import { AllEventsMap } from "../events";

type RmqPayloadOptions = RmqRecordOptions & { channel?: string };
type RmqPayloadExtras = {
  pattern?: keyof AllEventsMap;
  id?: string;
  rxCorrelationId?: string;
};

export class RmqPayload<TData = any> {
  constructor(
    public readonly data: TData,
    public options?: RmqPayloadOptions,
    public extras?: RmqPayloadExtras,
  ) {}
}

export class RmqClientSerializer implements Serializer<
  ReadPacket,
  ReadPacket & Partial<RmqPayload>
> {
  serialize(packet: ReadPacket): ReadPacket & Partial<RmqPayload> {
    if (packet?.data instanceof RmqPayload) {
      const r = packet.data;
      return { ...packet, data: r.data, options: r.options, ...r.extras };
    }
    return packet;
  }
}
