import { ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import { createInMemoryPrismaMock } from '../prisma/prisma-mock.helper.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { AuthGuard, type AuthenticatedRequest } from './auth.guard.js';
import { AuthService } from './auth.service.js';

function createMockExecutionContext(
  headers: Record<string, string | undefined>,
): { context: ExecutionContext; request: Partial<AuthenticatedRequest> } {
  const request: Partial<AuthenticatedRequest> = {
    headers,
  };
  const context = {
    switchToHttp: () => ({
      getRequest: () => request,
    }),
  } as unknown as ExecutionContext;

  return { context, request };
}

describe('AuthGuard', () => {
  let authGuard: AuthGuard;
  let authService: AuthService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [
        JwtModule.register({
          secret: 'garasiu-local-dev-secret-9f4c2a8b1d7e6035',
          signOptions: { expiresIn: '1d' },
        }),
      ],
      providers: [
        AuthGuard,
        AuthService,
        {
          provide: PrismaService,
          useValue: createInMemoryPrismaMock(),
        },
      ],
    }).compile();

    authGuard = module.get<AuthGuard>(AuthGuard);
    authService = module.get<AuthService>(AuthService);
  });

  it('should reject requests without a token with UnauthorizedException (401)', () => {
    const { context } = createMockExecutionContext({});
    expect(() => authGuard.canActivate(context)).toThrow(UnauthorizedException);
  });

  it('should reject malformed Authorization headers even when cookie exists', async () => {
    const { accessToken } = await authService.signup({
      fullName: 'Guard Tester',
      email: 'guard@example.com',
      password: 'Password123!',
    });

    const basicHeader = createMockExecutionContext({
      authorization: 'Basic abc123',
      cookie: `garasiu_session=${encodeURIComponent(accessToken)}`,
    });
    expect(() => authGuard.canActivate(basicHeader.context)).toThrow(
      UnauthorizedException,
    );

    const emptyBearer = createMockExecutionContext({
      authorization: 'Bearer   ',
    });
    expect(() => authGuard.canActivate(emptyBearer.context)).toThrow(
      UnauthorizedException,
    );
  });

  it('should reject invalid or tampered JWT tokens with UnauthorizedException (401)', () => {
    const { context } = createMockExecutionContext({
      authorization: 'Bearer invalid.jwt.token',
    });
    expect(() => authGuard.canActivate(context)).toThrow(UnauthorizedException);
  });

  it('should allow requests with a valid Bearer JWT and attach user payload', async () => {
    const { accessToken, user } = await authService.signup({
      fullName: 'Valid Owner',
      email: 'valid@example.com',
      password: 'Password123!',
    });

    const { context, request } = createMockExecutionContext({
      authorization: `Bearer ${accessToken}`,
    });

    expect(authGuard.canActivate(context)).toBe(true);
    expect(request.user).toBeDefined();
    expect(request.user!.sub).toBe(user.id);
    expect(request.user!.email).toBe('valid@example.com');
  });
});
