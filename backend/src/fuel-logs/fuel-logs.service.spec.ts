import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { createInMemoryPrismaMock } from '../prisma/prisma-mock.helper.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { VehicleType } from '../vehicles/entities/vehicle.entity.js';
import { VehiclesService } from '../vehicles/vehicles.service.js';
import { FuelLogsService } from './fuel-logs.service.js';

const USER_A = '11111111-1111-4111-8111-111111111111';
const USER_B = '22222222-2222-4222-8222-222222222222';

describe('FuelLogsService', () => {
  let fuelLogsService: FuelLogsService;
  let vehiclesService: VehiclesService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        VehiclesService,
        FuelLogsService,
        {
          provide: PrismaService,
          useValue: createInMemoryPrismaMock(),
        },
      ],
    }).compile();

    vehiclesService = module.get<VehiclesService>(VehiclesService);
    fuelLogsService = module.get<FuelLogsService>(FuelLogsService);
  });

  it('should compute full-to-full fuelEfficiency and sync vehicle odometer', async () => {
    const vehicle = await vehiclesService.create(USER_A, {
      brand: 'Toyota',
      model: 'GR Yaris',
      type: VehicleType.CAR,
      tankCapacity: 50,
      initialOdometer: 10000,
    });

    const firstFill = await fuelLogsService.create(USER_A, {
      vehicleId: vehicle.id,
      fuelType: 'Pertamax Turbo',
      liters: 30,
      totalCost: 420000,
      odometerAtRefuel: 10200,
      isFullTank: true,
      refuelDate: '2026-11-10',
    });

    expect(firstFill.id).toBe(1);
    expect(firstFill.fuelEfficiency).toBeNull();
    expect(
      (await vehiclesService.findOne(vehicle.id, USER_A)).currentOdometer,
    ).toBe(10200);

    const secondFill = await fuelLogsService.create(USER_A, {
      vehicleId: vehicle.id,
      fuelType: 'Pertamax Turbo',
      liters: 25,
      totalCost: 350000,
      odometerAtRefuel: 10550,
      isFullTank: true,
      refuelDate: '2026-11-19',
    });

    expect(secondFill.id).toBe(2);
    expect(secondFill.fuelEfficiency).toBe(14);
    expect(
      (await vehiclesService.findOne(vehicle.id, USER_A)).currentOdometer,
    ).toBe(10550);
  });

  it('should throw NotFoundException for missing vehicleId or missing fuel log id', async () => {
    await expect(
      fuelLogsService.create(USER_A, {
        vehicleId: '00000000-0000-4000-8000-000000000000',
        fuelType: 'Pertamax',
        liters: 20,
        totalCost: 260000,
        odometerAtRefuel: 1000,
        isFullTank: true,
        refuelDate: '2026-11-19',
      }),
    ).rejects.toThrow(NotFoundException);

    await expect(fuelLogsService.findOne(999, USER_A)).rejects.toThrow(
      NotFoundException,
    );
  });

  it('should throw BadRequestException when odometer moves backward or liters exceed tankCapacity', async () => {
    const vehicle = await vehiclesService.create(USER_A, {
      brand: 'Honda',
      model: 'Civic',
      type: VehicleType.CAR,
      tankCapacity: 47,
      initialOdometer: 15000,
    });

    await expect(
      fuelLogsService.create(USER_A, {
        vehicleId: vehicle.id,
        fuelType: 'Pertamax',
        liters: 20,
        totalCost: 260000,
        odometerAtRefuel: 14500,
        isFullTank: true,
        refuelDate: '2026-11-19',
      }),
    ).rejects.toThrow(BadRequestException);

    await expect(
      fuelLogsService.create(USER_A, {
        vehicleId: vehicle.id,
        fuelType: 'Pertamax',
        liters: 50,
        totalCost: 650000,
        odometerAtRefuel: 15300,
        isFullTank: true,
        refuelDate: '2026-11-19',
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('should support findAll, findOne, update, and remove scoped per user', async () => {
    const vehicle = await vehiclesService.create(USER_A, {
      brand: 'Ducati',
      model: 'Panigale V4R',
      type: VehicleType.MOTORCYCLE,
      tankCapacity: 16,
      initialOdometer: 5000,
    });

    const created = await fuelLogsService.create(USER_A, {
      vehicleId: vehicle.id,
      fuelType: 'Shell V-Power',
      liters: 12,
      totalCost: 192000,
      odometerAtRefuel: 5180,
      isFullTank: false,
      refuelDate: '2026-11-19',
    });

    expect(await fuelLogsService.findAll(USER_A, vehicle.id)).toHaveLength(1);
    expect(await fuelLogsService.findAll(USER_B)).toHaveLength(0);
    await expect(fuelLogsService.findOne(created.id, USER_B)).rejects.toThrow(
      NotFoundException,
    );

    expect((await fuelLogsService.findOne(created.id, USER_A)).fuelType).toBe(
      'Shell V-Power',
    );

    const updated = await fuelLogsService.update(created.id, USER_A, {
      fuelType: 'BP Ultimate',
      totalCost: 200000,
    });
    expect(updated.fuelType).toBe('BP Ultimate');
    expect(updated.totalCost).toBe(200000);

    const removed = await fuelLogsService.remove(created.id, USER_A);
    expect(removed.deleted).toBe(true);
    expect(removed.id).toBe(created.id);
    expect(await fuelLogsService.findAll(USER_A)).toHaveLength(0);
  });
});
