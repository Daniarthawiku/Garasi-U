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

const DEFAULT_PART_NAME = 'Perawatan Umum';
const DEFAULT_WORKSHOP = 'Bengkel Umum';
const DEFAULT_COST = 0;
const DEFAULT_ODOMETER = 0;
const DEFAULT_INTERVAL_KM = 5000;
const MAX_TEXT_LENGTH = 80;
const MAX_COST = 500_000_000;
const MAX_INT32 = 2_147_483_647;
const MIN_INTERVAL_KM = 500;
const MAX_INTERVAL_KM = 100_000;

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

function getTodayIsoDate(): string {
  return new Date().toISOString().split('T')[0];
}

function stripControlChars(value: string): string {
  let result = '';
  for (let i = 0; i < value.length; i += 1) {
    const code = value.charCodeAt(i);
    result += code < 32 || code === 127 ? ' ' : value[i];
  }
  return result.replace(/\s+/g, ' ').trim();
}

function isSuspiciousText(value: string): boolean {
  return SUSPICIOUS_PATTERNS.some((pattern) => pattern.test(value));
}

function sanitizeTextField(
  value: unknown,
  fallback: string,
): { value: string; wasSuspicious: boolean; hadValidInput: boolean } {
  if (typeof value !== 'string') {
    return { value: fallback, wasSuspicious: false, hadValidInput: false };
  }

  const cleaned = stripControlChars(value);
  if (!cleaned) {
    return { value: fallback, wasSuspicious: false, hadValidInput: false };
  }

  if (isSuspiciousText(cleaned)) {
    return { value: fallback, wasSuspicious: true, hadValidInput: false };
  }

  return {
    value: cleaned.slice(0, MAX_TEXT_LENGTH).trim() || fallback,
    wasSuspicious: false,
    hadValidInput: true,
  };
}

function parseFiniteNumber(value: unknown): number | null {
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : null;
  }

  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed) {
      return null;
    }
    const parsed = Number(trimmed);
    return Number.isFinite(parsed) ? parsed : null;
  }

  return null;
}

function normalizeCategory(value: unknown): {
  value: ServiceCategory;
  hadValidInput: boolean;
} {
  if (typeof value === 'string') {
    const normalizedKey = stripControlChars(value).toUpperCase();
    const mapped = CATEGORY_ALIASES[normalizedKey];
    if (mapped) {
      return { value: mapped, hadValidInput: true };
    }
  }

  return {
    value: ServiceCategory.ROUTINE_MAINTENANCE,
    hadValidInput: false,
  };
}

function normalizeCost(value: unknown): {
  value: number;
  hadValidInput: boolean;
} {
  const num = parseFiniteNumber(value);
  if (num === null || num < 0 || num > MAX_COST) {
    return { value: DEFAULT_COST, hadValidInput: false };
  }

  return {
    value: Math.round(num * 100) / 100,
    hadValidInput: true,
  };
}

function normalizeOdometer(value: unknown): {
  value: number;
  hadValidInput: boolean;
} {
  const num = parseFiniteNumber(value);
  if (num === null || num < 0 || num > MAX_INT32) {
    return { value: DEFAULT_ODOMETER, hadValidInput: false };
  }

  return {
    value: Math.round(num),
    hadValidInput: true,
  };
}

function normalizeIntervalKm(value: unknown): {
  value: number;
  hadValidInput: boolean;
} {
  const num = parseFiniteNumber(value);
  if (num === null || num < MIN_INTERVAL_KM || num > MAX_INTERVAL_KM) {
    return { value: DEFAULT_INTERVAL_KM, hadValidInput: false };
  }

  return {
    value: Math.round(num),
    hadValidInput: true,
  };
}

function normalizeServiceDate(value: unknown): {
  value: string;
  hadValidInput: boolean;
} {
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (ISO_DATE_REGEX.test(trimmed)) {
      const [yearStr, monthStr, dayStr] = trimmed.split('-');
      const year = Number(yearStr);
      const month = Number(monthStr);
      const day = Number(dayStr);
      const date = new Date(Date.UTC(year, month - 1, day));

      if (
        date.getUTCFullYear() === year &&
        date.getUTCMonth() === month - 1 &&
        date.getUTCDate() === day
      ) {
        return { value: trimmed, hadValidInput: true };
      }
    }
  }

  return { value: getTodayIsoDate(), hadValidInput: false };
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
      if (
        candidate !== null &&
        typeof candidate === 'object' &&
        !Array.isArray(candidate)
      ) {
        parsed = candidate as Record<string, unknown>;
      } else {
        parseFailed = true;
      }
    } catch {
      parseFailed = true;
    }
  }

  const partResult = sanitizeTextField(
    parsed.partName ?? parsed.part,
    DEFAULT_PART_NAME,
  );
  const categoryResult = normalizeCategory(parsed.category);
  const workshopResult = sanitizeTextField(parsed.workshop, DEFAULT_WORKSHOP);
  const costResult = normalizeCost(parsed.cost);
  const odometerResult = normalizeOdometer(parsed.odometerAtService);
  const intervalResult = normalizeIntervalKm(
    parsed.recommendedIntervalKm ?? parsed.partIntervalKm,
  );
  const dateResult = normalizeServiceDate(parsed.serviceDate);

  const wasSuspicious =
    partResult.wasSuspicious || workshopResult.wasSuspicious;
  const hasAnyExtractedField =
    partResult.hadValidInput ||
    categoryResult.hadValidInput ||
    workshopResult.hadValidInput ||
    costResult.hadValidInput ||
    odometerResult.hadValidInput ||
    intervalResult.hadValidInput ||
    dateResult.hadValidInput;

  let warning: string | null = null;
  if (parseFailed) {
    warning =
      'Respons AI tidak berformat JSON valid. Draft diisi dengan nilai default, silakan periksa kembali sebelum menyimpan.';
  } else if (wasSuspicious) {
    warning =
      'Terdeteksi teks tidak valid pada respons AI dan telah disanitasi. Silakan periksa kembali draft sebelum menyimpan.';
  } else if (!hasAnyExtractedField) {
    warning =
      'Input tidak terdeteksi sebagai catatan servis kendaraan. Draft diisi dengan nilai default, silakan lengkapi secara manual.';
  }

  return {
    isDraft: true,
    warning,
    data: {
      vehicleId: vehicleId ?? null,
      partName: partResult.value,
      category: categoryResult.value,
      workshop: workshopResult.value,
      cost: costResult.value,
      odometerAtService: odometerResult.value,
      recommendedIntervalKm: intervalResult.value,
      serviceDate: dateResult.value,
      status: ServiceLogStatus.COMPLETED,
    },
  };
}
