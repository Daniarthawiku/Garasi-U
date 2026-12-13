import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ParseServiceDto } from './dto/parse-service.dto.js';
import {
  normalizeServiceDraft,
  type ServiceLogDraft,
} from './utils/normalize-service-draft.js';

export interface GroqAiConfig {
  apiUrl: string;
  apiKey: string | undefined;
  model: string;
}

export interface ParseServiceResponse {
  vehicleId: string | null;
  draft: ServiceLogDraft;
}

@Injectable()
export class AiService {
  constructor(private readonly configService: ConfigService) {}

  getGroqConfig(): GroqAiConfig {
    return {
      apiUrl:
        this.configService.get<string>('AI_API_URL') ??
        'https://api.groq.com/openai/v1/chat/completions',
      apiKey: this.configService.get<string>('GROQ_API_KEY'),
      model:
        this.configService.get<string>('GROQ_MODEL') ??
        'llama-3.3-70b-versatile',
    };
  }

  parseServiceLog(dto: ParseServiceDto): ParseServiceResponse {
    // TODO(Step 2): Integrasikan pemanggilan HTTP ke Groq menggunakan getGroqConfig()
    return {
      vehicleId: dto.vehicleId ?? null,
      draft: normalizeServiceDraft({
        notes: dto.rawText,
      }),
    };
  }
}
