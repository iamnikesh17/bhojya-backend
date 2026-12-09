export interface UserPayload {
  iat?: number;
  exp?: number;
  userId: string;
  sessionId: string;
  type: "user";
}
export type AuthPayload = UserPayload;
