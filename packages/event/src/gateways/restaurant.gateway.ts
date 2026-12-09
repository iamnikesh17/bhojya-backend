import { Logger } from "@nestjs/common";
import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  OnGatewayInit,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from "@nestjs/websockets";
import { Server, Socket } from "socket.io";
import {
  WebSocketMiddleware,
  WebsocketAuthGuard,
} from "../guards/websocket-guard";

@WebSocketGateway({
  cors: { origin: "http://localhost:3000", credentials: true },
})
export class RestaurantGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer() server: Server;
  constructor(private authGuard: WebsocketAuthGuard) {}

  afterInit(server: Server) {
    server.use(WebSocketMiddleware(this.authGuard)); // auth at the handshake
  }
  handleConnection(c: Socket) {
    Logger.log(`connected ${c.id}`, "RestaurantGateway");
  }
  handleDisconnect(c: Socket) {
    Logger.log(`disconnected ${c.id}`, "RestaurantGateway");
  }

  @SubscribeMessage("join-restaurant")
  join(
    @ConnectedSocket() c: Socket,
    @MessageBody() d: { restaurantId: string },
  ) {
    c.join(`restaurant:${d.restaurantId}`);
    return { joined: d.restaurantId };
  }
  @SubscribeMessage("leave-restaurant")
  leave(
    @ConnectedSocket() c: Socket,
    @MessageBody() d: { restaurantId: string },
  ) {
    c.leave(`restaurant:${d.restaurantId}`);
    return { left: d.restaurantId };
  }
  emitToRestaurant(restaurantId: string, event: string, payload: unknown) {
    this.server.to(`restaurant:${restaurantId}`).emit(event, payload);
  }
}
