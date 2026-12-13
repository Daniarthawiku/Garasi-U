import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard.js';
import { AiService } from './ai.service.js';
import { ParseServiceDto } from './dto/parse-service.dto.js';
import type { NormalizedServiceDraftResult } from './utils/normalize-service-draft.js';

@Controller('ai')
@UseGuards(AuthGuard)
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post('parse-service')
  parseService(
    @Body() dto: ParseServiceDto,
  ): Promise<NormalizedServiceDraftResult> {
    return this.aiService.parseServiceLog(dto);
  }
}
