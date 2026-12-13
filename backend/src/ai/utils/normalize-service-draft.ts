import { ServiceCategory } from '../../service-logs/entities/service-log.entity.js';

export interface ServiceLogDraft {
  serviceDate: string | null;
  odometerAtService: number | null;
  category: ServiceCategory;
  part: string | null;
  workshop: string | null;
  cost: number | null;
  isWarrantyClaim: boolean;
  notes: string | null;
  partIntervalKm: number | null;
}

const VALID_CATEGORIES = new Set<string>(Object.values(ServiceCategory));

function normalizeOptionalString(
  value: unknown,
  maxLength?: number,
): string | null {
  if (typeof value !== 'string') {
    return null;
  }

  const trimmed = value.trim();
  if (!trimmed) {
    return null;
  }

  return maxLength ? trimmed.slice(0, maxLength) : trimmed;
}

function normalizeDateString(value: unknown): string | null {
  if (typeof value !== 'string') {
    return null;
  }

  const trimmed = value.trim();
  if (!trimmed) {
    return null;
  }

  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) {
    return null;
  }

  return trimmed;
}

function normalizeNonNegativeInt(value: unknown): number | null {
  const numeric = typeof value === 'string' ? Number(value.trim()) : value;
  if (typeof numeric !== 'number' || !Number.isFinite(numeric) || numeric < 0) {
    return null;
  }

  return Math.round(numeric);
}

function normalizePositiveNumber(value: unknown): number | null {
  const numeric = typeof value === 'string' ? Number(value.trim()) : value;
  if (typeof numeric !== 'number' || !Number.isFinite(numeric) || numeric <= 0) {
    return null;
  }

  return Math.round(numeric * 100) / 100;
}

function normalizePartIntervalKm(value: unknown): number | null {
  const numeric = normalizeNonNegativeInt(value);
  if (numeric === null || numeric < 100) {
    return null;
  }

  return numeric;
}

function normalizeCategory(value: unknown): ServiceCategory {
  if (typeof value === 'string') {
    const upper = value.trim().toUpperCase();
    if (VALID_CATEGORIES.has(upper)) {
      return upper as ServiceCategory;
    }
  }

  return ServiceCategory.ROUTINE_MAINTENANCE;
}

export function normalizeServiceDraft(raw: unknown): ServiceLogDraft {
  const input =
    raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};

  return {
    serviceDate: normalizeDateString(input.serviceDate),
    odometerAtService: normalizeNonNegativeInt(input.odometerAtService),
    category: normalizeCategory(input.category),
    part: normalizeOptionalString(input.part, 150),
    workshop: normalizeOptionalString(input.workshop, 120),
    cost: normalizePositiveNumber(input.cost),
    isWarrantyClaim:
      typeof input.isWarrantyClaim === 'boolean' ? input.isWarrantyClaim : false,
    notes: normalizeOptionalString(input.notes),
    partIntervalKm: normalizePartIntervalKm(input.partIntervalKm),
  };
}
