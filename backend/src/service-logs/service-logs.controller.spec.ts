import { Test, TestingModule } from '@nestjs/testing';
import { vi } from 'vitest';
import { AuthGuard, type AuthenticatedRequest } from '../auth/auth.guard.js';
import { ServiceCategory } from './entities/service-log.entity.js';
import { ServiceLogsController } from './service-logs.controller.js';
import { ServiceLogsService } from './service-logs.service.js';

const mockReq = {
  user: { sub: 'user-1', email: 'a@example.com', name: 'A' },
} as AuthenticatedRequest;

describe('ServiceLogsController', () => {
  let controller: ServiceLogsController;

  const mockServiceLogsService = {
    create: vi.fn(),
    findAll: vi.fn(),
    findOne: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ServiceLogsController],
      providers: [
        {
          provide: ServiceLogsService,
          useValue: mockServiceLogsService,
        },
      ],
    })
      .overrideGuard(AuthGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<ServiceLogsController>(ServiceLogsController);
  });

  it('should call serviceLogsService.create on POST /service-logs', () => {
    const dto = {
      vehicleId: 'uuid-vehicle',
      serviceDate: '2026-11-15',
      odometerAtService: 12000,
      category: ServiceCategory.ROUTINE_MAINTENANCE,
      part: 'Engine Oil',
      workshop: 'Prestiges Motocars',
      cost: 500000,
    };
    mockServiceLogsService.create.mockReturnValue({ id: 'uuid-log', ...dto });

    const result = controller.create(mockReq, dto);
    expect(mockServiceLogsService.create).toHaveBeenCalledWith('user-1', dto);
    expect(result.id).toBe('uuid-log');
  });

  it('should call serviceLogsService.findAll on GET /service-logs', () => {
    mockServiceLogsService.findAll.mockReturnValue([]);
    expect(
      controller.findAll(
        mockReq,
        'uuid-vehicle',
        ServiceCategory.ROUTINE_MAINTENANCE,
      ),
    ).toEqual([]);
    expect(mockServiceLogsService.findAll).toHaveBeenCalledWith(
      'user-1',
      'uuid-vehicle',
      ServiceCategory.ROUTINE_MAINTENANCE,
    );
  });

  it('should call serviceLogsService.findOne on GET /service-logs/:id', () => {
    mockServiceLogsService.findOne.mockReturnValue({ id: 'uuid-log' });
    expect(controller.findOne(mockReq, 'uuid-log')).toEqual({ id: 'uuid-log' });
    expect(mockServiceLogsService.findOne).toHaveBeenCalledWith(
      'uuid-log',
      'user-1',
    );
  });

  it('should call serviceLogsService.update on PATCH /service-logs/:id', () => {
    const dto = { cost: 750000 };
    mockServiceLogsService.update.mockReturnValue({ id: 'uuid-log', ...dto });
    expect(controller.update(mockReq, 'uuid-log', dto)).toEqual({
      id: 'uuid-log',
      ...dto,
    });
    expect(mockServiceLogsService.update).toHaveBeenCalledWith(
      'uuid-log',
      'user-1',
      dto,
    );
  });

  it('should call serviceLogsService.remove on DELETE /service-logs/:id', () => {
    mockServiceLogsService.remove.mockReturnValue({
      deleted: true,
      id: 'uuid-log',
    });
    expect(controller.remove(mockReq, 'uuid-log')).toEqual({
      deleted: true,
      id: 'uuid-log',
    });
    expect(mockServiceLogsService.remove).toHaveBeenCalledWith(
      'uuid-log',
      'user-1',
    );
  });
});

