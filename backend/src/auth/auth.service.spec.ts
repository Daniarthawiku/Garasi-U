import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import * as bcrypt from 'bcrypt';
import { createInMemoryPrismaMock } from '../prisma/prisma-mock.helper.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { AuthService } from './auth.service.js';

describe('AuthService', () => {
  let authService: AuthService;
  let prismaMock: ReturnType<typeof createInMemoryPrismaMock>;

  beforeEach(async () => {
    prismaMock = createInMemoryPrismaMock();
    const module: TestingModule = await Test.createTestingModule({
      imports: [
        JwtModule.register({
          secret: 'test-only-jwt-secret',
          signOptions: { expiresIn: '1d' },
        }),
      ],
      providers: [
        AuthService,
        {
          provide: PrismaService,
          useValue: prismaMock,
        },
      ],
    }).compile();

    authService = module.get<AuthService>(AuthService);
  });

  it('should register a new user with bcrypt hash, verify login, and verify issued JWT', async () => {
    const signupResult = await authService.signup({
      fullName: 'Karl Benz',
      email: 'newowner@example.com',
      primaryVehicle: 'Porsche 911 GT3',
      password: 'StrongPassword123!',
    });

    expect(signupResult.accessToken).toBeDefined();
    expect(signupResult.accessToken.split('.')).toHaveLength(3);
    expect(signupResult.user.email).toBe('newowner@example.com');

    const storedUser = await prismaMock.user.findUnique({
      where: { email: 'newowner@example.com' },
    });
    expect(storedUser).not.toBeNull();
    expect(storedUser!.passwordHash).not.toBe('StrongPassword123!');
    expect(storedUser!.passwordHash).toMatch(/^\$2[aby]\$\d{2}\$/);
    await expect(
      bcrypt.compare('StrongPassword123!', storedUser!.passwordHash),
    ).resolves.toBe(true);

    const loginResult = await authService.login({
      email: 'newowner@example.com',
      password: 'StrongPassword123!',
    });
    expect(loginResult.accessToken).toBeDefined();
    expect(loginResult.accessToken.split('.')).toHaveLength(3);
    expect(loginResult.user.id).toBe(signupResult.user.id);

    const payload = authService.verifyToken(loginResult.accessToken);
    expect(payload.sub).toBe(signupResult.user.id);
    expect(payload.email).toBe('newowner@example.com');
    expect(payload.exp).toBeDefined();
  });

  it('should reject duplicate signup emails and wrong login passwords', async () => {
    await authService.signup({
      fullName: 'Owner One',
      email: 'owner1@example.com',
      password: 'Password123!',
    });

    await expect(
      authService.signup({
        fullName: 'Owner Two',
        email: 'owner1@example.com',
        password: 'Password456!',
      }),
    ).rejects.toThrow(ConflictException);

    await expect(
      authService.login({
        email: 'owner1@example.com',
        password: 'WrongPassword',
      }),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('should reject tampered or invalid tokens', () => {
    expect(() => authService.verifyToken('invalid.token.here')).toThrow(
      UnauthorizedException,
    );
    expect(() => authService.verifyToken('abc.def')).toThrow(
      UnauthorizedException,
    );
  });

  it('should reject inactive users on login and getProfile', async () => {
    const { user } = await authService.signup({
      fullName: 'Inactive Owner',
      email: 'inactive@example.com',
      password: 'Password123!',
    });

    await prismaMock.user.update({
      where: { id: user.id },
      data: { isActive: false },
    });

    await expect(
      authService.login({
        email: 'inactive@example.com',
        password: 'Password123!',
      }),
    ).rejects.toThrow(UnauthorizedException);

    await expect(authService.getProfile(user.id)).rejects.toThrow(
      UnauthorizedException,
    );
  });
});
