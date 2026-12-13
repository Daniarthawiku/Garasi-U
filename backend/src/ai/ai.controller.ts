import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard.js';
import { AiService, type ParseServiceResponse } from './ai.service.js';
import { ParseServiceDto } from './dto/parse-service.dto.js';

@Controller('ai')
@UseGuards(AuthGuard)
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post('parse-service')
  parseService(@Body() dto: ParseServiceDto): ParseServiceResponse {
    return this.aiService.parseServiceLog(dto);
  }
}
