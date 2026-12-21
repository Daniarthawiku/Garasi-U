import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseEnumPipe,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard, type AuthenticatedRequest } from '../auth/auth.guard.js';
import { CreateServiceLogDto } from './dto/create-service-log.dto.js';
import { UpdateServiceLogDto } from './dto/update-service-log.dto.js';
import { ServiceCategory } from './entities/service-log.entity.js';
import { ServiceLogsService } from './service-logs.service.js';

@Controller('service-logs')
@UseGuards(AuthGuard)
export class ServiceLogsController {
  constructor(private readonly serviceLogsService: ServiceLogsService) {}

  @Post()
  create(
    @Req() req: AuthenticatedRequest,
    @Body() createServiceLogDto: CreateServiceLogDto,
  ) {
    return this.serviceLogsService.create(req.user!.sub, createServiceLogDto);
  }

  @Get()
  findAll(
    @Req() req: AuthenticatedRequest,
    @Query('vehicleId', new ParseUUIDPipe({ optional: true }))
    vehicleId?: string,
    @Query('category', new ParseEnumPipe(ServiceCategory, { optional: true }))
    category?: ServiceCategory,
  ) {
    return this.serviceLogsService.findAll(req.user!.sub, vehicleId, category);
  }

  @Get(':id')
  findOne(
    @Req() req: AuthenticatedRequest,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.serviceLogsService.findOne(id, req.user!.sub);
  }

  @Patch(':id')
  update(
    @Req() req: AuthenticatedRequest,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateServiceLogDto: UpdateServiceLogDto,
  ) {
    return this.serviceLogsService.update(
      id,
      req.user!.sub,
      updateServiceLogDto,
    );
  }

  @Delete(':id')
  remove(
    @Req() req: AuthenticatedRequest,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.serviceLogsService.remove(id, req.user!.sub);
  }
}

