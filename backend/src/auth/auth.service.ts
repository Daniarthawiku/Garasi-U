import { randomUUID } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  ConflictException,
  Injectable,
  OnModuleInit,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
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
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async onModuleInit(): Promise<void> {
    await this.seedLocalDummyAccount();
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
    if (process.env.NODE_ENV === 'production') return;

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

  private async signToken(
    user: StoredUserRecord,
    expiresInSeconds: number,
  ): Promise<string> {
    return this.jwtService.signAsync(
      {
        sub: user.id,
        email: user.email,
        name: user.name,
      },
      { expiresIn: expiresInSeconds },
    );
  }

  verifyToken(token: string): AuthTokenPayload {
    try {
      const payload = this.jwtService.verify<AuthTokenPayload>(token);
      if (!payload?.sub) {
        throw new UnauthorizedException('Malformed authentication token');
      }
      return payload;
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        throw error;
      }
      throw new UnauthorizedException(
        'Invalid or expired authentication token',
      );
    }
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
    if (!user.isActive) {
      throw new UnauthorizedException('User account is inactive');
    }

    const ttlSeconds = loginDto.rememberMe ? 7 * 24 * 60 * 60 : 24 * 60 * 60;
    const accessToken = await this.signToken(user, ttlSeconds);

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

    const accessToken = await this.signToken(newUser, 24 * 60 * 60);

    return {
      accessToken,
      user: this.toPublicUser(newUser),
    };
  }

  async getProfile(userId: string): Promise<PublicUser> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });
    if (!user || !user.isActive) {
      throw new UnauthorizedException('User session is no longer valid');
    }
    return this.toPublicUser(user);
  }
}
