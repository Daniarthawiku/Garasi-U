import { Transform } from 'class-transformer';
import {
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  MinLength,
} from 'class-validator';

import { trimString } from '../../common/dto-transforms.js';

export class ParseServiceDto {
  @Transform(trimString)
  @IsString()
  @IsNotEmpty()
  @MinLength(5)
  @MaxLength(500)
  rawText: string;

  @IsOptional()
  @IsUUID()
  vehicleId?: string;
}
