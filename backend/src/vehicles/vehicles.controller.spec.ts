import { Test, TestingModule } from '@nestjs/testing';
import { vi } from 'vitest';
import { AuthGuard, type AuthenticatedRequest } from '../auth/auth.guard.js';
import { VehicleType } from './entities/vehicle.entity.js';
import { VehiclesController } from './vehicles.controller.js';
import { VehiclesService } from './vehicles.service.js';

const mockReq = {
  user: { sub: 'user-1', email: 'a@example.com', name: 'A' },
} as AuthenticatedRequest;

describe('VehiclesController', () => {
  let controller: VehiclesController;

  const mockVehiclesService = {
    create: vi.fn(),
    findAll: vi.fn(),
    findOne: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      controllers: [VehiclesController],
      providers: [
        {
          provide: VehiclesService,
          useValue: mockVehiclesService,
        },
      ],
    })
      .overrideGuard(AuthGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<VehiclesController>(VehiclesController);
  });

  it('should call vehiclesService.create on POST /vehicles', () => {
    const dto = {
      brand: 'Toyota',
      model: 'GR Yaris',
      type: VehicleType.CAR,
      initialOdometer: 1000,
    };
    mockVehiclesService.create.mockReturnValue({ id: 'uuid-1', ...dto });

    const result = controller.create(mockReq, dto);
    expect(mockVehiclesService.create).toHaveBeenCalledWith('user-1', dto);
    expect(result.id).toBe('uuid-1');
  });

  it('should call vehiclesService.findAll on GET /vehicles', () => {
    mockVehiclesService.findAll.mockReturnValue([]);
    expect(controller.findAll(mockReq)).toEqual([]);
    expect(mockVehiclesService.findAll).toHaveBeenCalledWith('user-1');
  });

  it('should call vehiclesService.findOne on GET /vehicles/:id', () => {
    mockVehiclesService.findOne.mockReturnValue({ id: 'uuid-1' });
    expect(controller.findOne(mockReq, 'uuid-1')).toEqual({ id: 'uuid-1' });
    expect(mockVehiclesService.findOne).toHaveBeenCalledWith(
      'uuid-1',
      'user-1',
    );
  });

  it('should call vehiclesService.update on PATCH /vehicles/:id', () => {
    const dto = { nickname: 'Pocket Rocket' };
    mockVehiclesService.update.mockReturnValue({ id: 'uuid-1', ...dto });
    expect(controller.update(mockReq, 'uuid-1', dto)).toEqual({
      id: 'uuid-1',
      ...dto,
    });
    expect(mockVehiclesService.update).toHaveBeenCalledWith(
      'uuid-1',
      'user-1',
      dto,
    );
  });

  it('should call vehiclesService.remove on DELETE /vehicles/:id', () => {
    mockVehiclesService.remove.mockReturnValue({ deleted: true, id: 'uuid-1' });
    expect(controller.remove(mockReq, 'uuid-1')).toEqual({
      deleted: true,
      id: 'uuid-1',
    });
    expect(mockVehiclesService.remove).toHaveBeenCalledWith('uuid-1', 'user-1');
  });
});

