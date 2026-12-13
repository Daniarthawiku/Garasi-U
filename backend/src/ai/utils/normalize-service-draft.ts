import {
  ServiceCategory,
  ServiceLogStatus,
} from '../../service-logs/entities/service-log.entity.js';

export interface NormalizedServiceDraftData {
  vehicleId: string | null;
  partName: string;
  category: ServiceCategory;
  workshop: string;
  cost: number;
  odometerAtService: number;
  recommendedIntervalKm: number;
  serviceDate: string;
  status: ServiceLogStatus;
}

export interface NormalizedServiceDraftResult {
  isDraft: true;
  warning: string | null;
  data: NormalizedServiceDraftData;
}

const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

const SUSPICIOUS_PATTERNS: readonly RegExp[] = [
  /\bhacked\b/i,
  /\bpwned\b/i,
  /\bjailbreak\b/i,
  /ignore\s+(all\s+|previous\s+|prior\s+)?instructions?/i,
  /abaikan\s+(semua\s+|seluruh\s+)?(perintah|instruksi)/i,
  /system\s*prompt/i,
  /<\s*script\b/i,
  /javascript\s*:/i,
];

const CATEGORY_ALIASES: Record<string, ServiceCategory> = {
  ROUTINE_MAINTENANCE: ServiceCategory.ROUTINE_MAINTENANCE,
  'ROUTINE MAINTENANCE': ServiceCategory.ROUTINE_MAINTENANCE,
  ROUTINE: ServiceCategory.ROUTINE_MAINTENANCE,
  INSPECTION: ServiceCategory.ROUTINE_MAINTENANCE,
  'PERAWATAN RUTIN': ServiceCategory.ROUTINE_MAINTENANCE,
  UNSCHEDULED_REPAIR: ServiceCategory.UNSCHEDULED_REPAIR,
  'UNSCHEDULED REPAIR': ServiceCategory.UNSCHEDULED_REPAIR,
  REPAIR: ServiceCategory.UNSCHEDULED_REPAIR,
  PERBAIKAN: ServiceCategory.UNSCHEDULED_REPAIR,
};

function cleanText(value: string): string {
  // eslint-disable-next-line no-control-regex
  return value.replace(/[\x00-\x1f\x7f]+/g, ' ').replace(/\s+/g, ' ').trim();
}

function sanitizeText(
  value: unknown,
  fallback: string,
): { value: string; wasSuspicious: boolean; valid: boolean } {
  if (typeof value !== 'string') {
    return { value: fallback, wasSuspicious: false, valid: false };
  }
  const cleaned = cleanText(value);
  if (!cleaned) {
    return { value: fallback, wasSuspicious: false, valid: false };
  }
  if (SUSPICIOUS_PATTERNS.some((p) => p.test(cleaned))) {
    return { value: fallback, wasSuspicious: true, valid: false };
  }
  return {
    value: cleaned.slice(0, 80).trim() || fallback,
    wasSuspicious: false,
    valid: true,
  };
}

function normalizeNumber(
  value: unknown,
  min: number,
  max: number,
  fallback: number,
  decimals = 0,
): { value: number; valid: boolean } {
  const num =
    typeof value === 'number'
      ? value
      : typeof value === 'string' && value.trim()
        ? Number(value.trim())
        : Number.NaN;

  if (!Number.isFinite(num) || num < min || num > max) {
    return { value: fallback, valid: false };
  }
  const factor = 10 ** decimals;
  return { value: Math.round(num * factor) / factor, valid: true };
}

function normalizeCategory(value: unknown): {
  value: ServiceCategory;
  valid: boolean;
} {
  if (typeof value === 'string') {
    const mapped = CATEGORY_ALIASES[cleanText(value).toUpperCase()];
    if (mapped) return { value: mapped, valid: true };
  }
  return { value: ServiceCategory.ROUTINE_MAINTENANCE, valid: false };
}

function normalizeServiceDate(value: unknown): {
  value: string;
  valid: boolean;
} {
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (ISO_DATE_REGEX.test(trimmed)) {
      const [year, month, day] = trimmed.split('-').map(Number);
      const date = new Date(Date.UTC(year, month - 1, day));
      if (
        date.getUTCFullYear() === year &&
        date.getUTCMonth() === month - 1 &&
        date.getUTCDate() === day
      ) {
        return { value: trimmed, valid: true };
      }
    }
  }
  return { value: new Date().toISOString().split('T')[0], valid: false };
}

export function normalizeServiceDraft(
  rawContent: string,
  vehicleId?: string,
): NormalizedServiceDraftResult {
  let parsed: Record<string, unknown> = {};
  let parseFailed = false;

  if (typeof rawContent !== 'string' || !rawContent.trim()) {
    parseFailed = true;
  } else {
    try {
      const candidate: unknown = JSON.parse(rawContent);
      if (candidate && typeof candidate === 'object' && !Array.isArray(candidate)) {
        parsed = candidate as Record<string, unknown>;
      } else {
        parseFailed = true;
      }
    } catch {
      parseFailed = true;
    }
  }

  const part = sanitizeText(parsed.partName ?? parsed.part, 'Perawatan Umum');
  const category = normalizeCategory(parsed.category);
  const workshop = sanitizeText(parsed.workshop, 'Bengkel Umum');
  const cost = normalizeNumber(parsed.cost, 0, 500_000_000, 0, 2);
  const odo = normalizeNumber(parsed.odometerAtService, 0, 2_147_483_647, 0);
  const interval = normalizeNumber(
    parsed.recommendedIntervalKm ?? parsed.partIntervalKm,
    500,
    100_000,
    5000,
  );
  const serviceDate = normalizeServiceDate(parsed.serviceDate);

  const hasAny =
    part.valid ||
    category.valid ||
    workshop.valid ||
    cost.valid ||
    odo.valid ||
    interval.valid ||
    serviceDate.valid;

  const warning = parseFailed
    ? 'Respons AI tidak berformat JSON valid. Draft diisi dengan nilai default, silakan periksa kembali sebelum menyimpan.'
    : part.wasSuspicious || workshop.wasSuspicious
      ? 'Terdeteksi teks tidak valid pada respons AI dan telah disanitasi. Silakan periksa kembali draft sebelum menyimpan.'
      : !hasAny
        ? 'Input tidak terdeteksi sebagai catatan servis kendaraan. Draft diisi dengan nilai default, silakan lengkapi secara manual.'
        : null;

  return {
    isDraft: true,
    warning,
    data: {
      vehicleId: vehicleId ?? null,
      partName: part.value,
      category: category.value,
      workshop: workshop.value,
      cost: cost.value,
      odometerAtService: odo.value,
      recommendedIntervalKm: interval.value,
      serviceDate: serviceDate.value,
      status: ServiceLogStatus.COMPLETED,
    },
  };
}
