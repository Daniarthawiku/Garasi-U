import { createHmac, randomUUID, timingSafeEqual } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  ConflictException,
  Injectable,
  OnModuleInit,
  UnauthorizedException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service.js';
import { LoginDto } from './dto/login.dto.js';
import { SignupDto } from './dto/signup.dto.js';
import { AuthTokenPayload, PublicUser } from './entities/user.entity.js';

const BCRYPT_SALT_ROUNDS = 10;

interface DummyAccountJson {
  id?: string;
  name?: string;
  email?: string;
  password?: string;
  primaryVehicle?: string;
}

interface StoredUserRecord {
  id: string;
  name: string;
  email: string;
  primaryVehicle: string | null;
  passwordSalt: string;
  passwordHash: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export type { AuthTokenPayload, PublicUser };

@Injectable()
export class AuthService implements OnModuleInit {
  constructor(private readonly prisma: PrismaService) {}

  async onModuleInit(): Promise<void> {
    await this.seedLocalDummyAccount();
  }

  private getSigningSecret(): string {
    return (
      process.env.AUTH_SECRET || 'garasiu-local-dev-secret-9f4c2a8b1d7e6035'
    );
  }

  private async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, BCRYPT_SALT_ROUNDS);
  }

  private async verifyPassword(
    password: string,
    user: StoredUserRecord,
  ): Promise<boolean> {
    if (!user.passwordHash) return false;
    return bcrypt.compare(password, user.passwordHash);
  }

  private async seedLocalDummyAccount(): Promise<void> {
    const candidatePaths = [
      resolve(import.meta.dirname, 'dummy-account.local.json'),
      resolve(process.cwd(), 'src/auth/dummy-account.local.json'),
      resolve(process.cwd(), 'backend/src/auth/dummy-account.local.json'),
    ];

    const foundPath = candidatePaths.find((p) => existsSync(p));
    if (!foundPath) return;

    try {
      const raw = readFileSync(foundPath, 'utf8');
      const parsed = JSON.parse(raw) as DummyAccountJson;
      if (!parsed.email || !parsed.password) return;

      const normalizedEmail = parsed.email.trim().toLowerCase();
      const existing = await this.prisma.user.findUnique({
        where: { email: normalizedEmail },
      });
      if (existing) {
        if (!existing.passwordHash.startsWith('$2')) {
          await this.prisma.user.update({
            where: { id: existing.id },
            data: {
              passwordSalt: '',
              passwordHash: await this.hashPassword(parsed.password),
            },
          });
        }
        return;
      }

      const isUuid =
        typeof parsed.id === 'string' &&
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
          parsed.id,
        );

      await this.prisma.user.create({
        data: {
          id: isUuid ? parsed.id : randomUUID(),
          name: parsed.name?.trim() || 'GarasiU Owner',
          email: normalizedEmail,
          primaryVehicle: parsed.primaryVehicle?.trim() || null,
          passwordSalt: '',
          passwordHash: await this.hashPassword(parsed.password),
          isActive: true,
        },
      });
    } catch {
      // Abaikan jika file lokal tidak valid JSON atau gagal seed
    }
  }

  private signToken(payload: AuthTokenPayload): string {
    const encodedPayload = Buffer.from(JSON.stringify(payload)).toString(
      'base64url',
    );
    const signature = createHmac('sha256', this.getSigningSecret())
      .update(encodedPayload)
      .digest('base64url');
    return `${encodedPayload}.${signature}`;
  }

  verifyToken(token: string): AuthTokenPayload {
    const parts = token.split('.');
    if (parts.length !== 2) {
      throw new UnauthorizedException('Invalid authentication token');
    }

    const [encodedPayload, providedSignature] = parts;
    const expectedSignature = createHmac('sha256', this.getSigningSecret())
      .update(encodedPayload)
      .digest('base64url');

    const providedBuf = Buffer.from(providedSignature);
    const expectedBuf = Buffer.from(expectedSignature);
    if (
      providedBuf.length !== expectedBuf.length ||
      !timingSafeEqual(providedBuf, expectedBuf)
    ) {
      throw new UnauthorizedException('Invalid authentication signature');
    }

    let payload: AuthTokenPayload;
    try {
      payload = JSON.parse(
        Buffer.from(encodedPayload, 'base64url').toString('utf8'),
      ) as AuthTokenPayload;
    } catch {
      throw new UnauthorizedException('Malformed authentication token');
    }

    if (!payload.sub || !payload.exp || payload.exp <= Date.now()) {
      throw new UnauthorizedException('Authentication session has expired');
    }

    return payload;
  }

  private toPublicUser(user: StoredUserRecord): PublicUser {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      primaryVehicle: user.primaryVehicle,
      isActive: user.isActive,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }

  async login(
    loginDto: LoginDto,
  ): Promise<{ accessToken: string; user: PublicUser }> {
    const normalizedEmail = loginDto.email.trim().toLowerCase();
    const user = await this.prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (!user || !(await this.verifyPassword(loginDto.password, user))) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const ttlMs = loginDto.rememberMe
      ? 7 * 24 * 60 * 60 * 1000
      : 24 * 60 * 60 * 1000;
    const accessToken = this.signToken({
      sub: user.id,
      email: user.email,
      name: user.name,
      exp: Date.now() + ttlMs,
    });

    return {
      accessToken,
      user: this.toPublicUser(user),
    };
  }

  async signup(
    signupDto: SignupDto,
  ): Promise<{ accessToken: string; user: PublicUser }> {
    const normalizedEmail = signupDto.email.trim().toLowerCase();
    const existing = await this.prisma.user.findUnique({
      where: { email: normalizedEmail },
    });
    if (existing) {
      throw new ConflictException(
        `Account with email "${normalizedEmail}" already exists`,
      );
    }

    const passwordHash = await this.hashPassword(signupDto.password);
    const newUser = await this.prisma.user.create({
      data: {
        name: signupDto.fullName.trim(),
        email: normalizedEmail,
        primaryVehicle: signupDto.primaryVehicle?.trim() || null,
        passwordSalt: '',
        passwordHash,
        isActive: true,
      },
    });

    const accessToken = this.signToken({
      sub: newUser.id,
      email: newUser.email,
      name: newUser.name,
      exp: Date.now() + 24 * 60 * 60 * 1000,
    });

    return {
      accessToken,
      user: this.toPublicUser(newUser),
    };
  }

  async getProfile(userId: string): Promise<PublicUser> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });
    if (!user) {
      throw new UnauthorizedException('User session is no longer valid');
    }
    return this.toPublicUser(user);
  }
}
