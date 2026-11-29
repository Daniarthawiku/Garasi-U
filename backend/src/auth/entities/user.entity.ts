export class PublicUser {
  id: string;
  name: string;
  email: string;
  isActive?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface AuthTokenPayload {
  sub: string;
  email: string;
  name: string;
  iat?: number;
  exp?: number;
}
