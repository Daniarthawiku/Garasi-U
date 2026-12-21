import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard, type AuthenticatedRequest } from '../auth/auth.guard.js';
import { CreateFuelLogDto } from './dto/create-fuel-log.dto.js';
import { UpdateFuelLogDto } from './dto/update-fuel-log.dto.js';
import { FuelLogsService } from './fuel-logs.service.js';

@Controller('fuel-logs')
@UseGuards(AuthGuard)
export class FuelLogsController {
  constructor(private readonly fuelLogsService: FuelLogsService) {}

  @Post()
  create(
    @Req() req: AuthenticatedRequest,
    @Body() createFuelLogDto: CreateFuelLogDto,
  ) {
    return this.fuelLogsService.create(req.user!.sub, createFuelLogDto);
  }

  @Get()
  findAll(
    @Req() req: AuthenticatedRequest,
    @Query('vehicleId', new ParseUUIDPipe({ optional: true }))
    vehicleId?: string,
  ) {
    return this.fuelLogsService.findAll(req.user!.sub, vehicleId);
  }

  @Get(':id')
  findOne(
    @Req() req: AuthenticatedRequest,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.fuelLogsService.findOne(id, req.user!.sub);
  }

  @Patch(':id')
  update(
    @Req() req: AuthenticatedRequest,
    @Param('id', ParseIntPipe) id: number,
    @Body() updateFuelLogDto: UpdateFuelLogDto,
  ) {
    return this.fuelLogsService.update(id, req.user!.sub, updateFuelLogDto);
  }

  @Delete(':id')
  remove(
    @Req() req: AuthenticatedRequest,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.fuelLogsService.remove(id, req.user!.sub);
  }
}
