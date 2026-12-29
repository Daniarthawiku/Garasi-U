const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "") ||
  "http://localhost:4000";

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const VEHICLE_STATUS_MAP = {
  NOT_SYNC: { label: "Not Sync", variant: "neutral" },
  HEALTHY: { label: "Healthy", variant: "success" },
  SERVICE_SOON: { label: "Service Soon", variant: "warning" },
  NEED_MAINTENANCE: { label: "Need Maintenance", variant: "danger" },
};

const SERVICE_CATEGORY_TO_UI = {
  ROUTINE_MAINTENANCE: "Routine Maintenance",
  UNSCHEDULED_REPAIR: "Unscheduled Repair",
};

const SERVICE_CATEGORY_TO_API = {
  "Routine Maintenance": "ROUTINE_MAINTENANCE",
  "Unscheduled Repair": "UNSCHEDULED_REPAIR",
};

const SERVICE_STATUS_TO_UI = {
  VERIFIED: "Verified",
  COMPLETED: "Completed",
};

export function formatIsoDateDisplay(isoString) {
  if (!isoString) return "";
  const datePart = String(isoString).slice(0, 10);
  const parts = datePart.split("-");
  if (parts.length === 3) {
    const [year, month, day] = parts;
    const monthName = MONTHS[parseInt(month, 10) - 1];
    if (monthName) return `${day} ${monthName} ${year}`;
  }
  return datePart;
}

export function mapBackendVehicle(vehicle) {
  const statusObj =
    VEHICLE_STATUS_MAP[vehicle.serviceStatus] || VEHICLE_STATUS_MAP.NOT_SYNC;
  const typeLabel = vehicle.type === "MOTORCYCLE" ? "Motorcycle" : "Car";

  const mappedParts = (vehicle.parts || []).map((part) => {
    const dueOdo = (part.lastServiceOdo || 0) + (part.intervalKm || 0);
    const overKm =
      part.wear > 100 && vehicle.currentOdometer > dueOdo
        ? vehicle.currentOdometer - dueOdo
        : undefined;

    return {
      id: part.id,
      name: part.name,
      wear: part.wear ?? 0,
      overKm,
      intervalKm: part.intervalKm,
      lastServiceOdo: part.lastServiceOdo,
      lastServiceDate: part.lastServiceDate,
    };
  });

  return {
    id: vehicle.id,
    brand: vehicle.brand,
    model: vehicle.model,
    name: `${vehicle.brand} ${vehicle.model}`.trim(),
    nickname: vehicle.nickname,
    type: typeLabel,
    category: typeLabel,
    year: vehicle.year,
    plate: vehicle.plate,
    tankCapacity: vehicle.tankCapacity,
    initialOdometer: vehicle.initialOdometer,
    odometer: vehicle.currentOdometer,
    isActive: vehicle.isActive,
    lastService: vehicle.lastServiceDate
      ? formatIsoDateDisplay(vehicle.lastServiceDate)
      : null,
    serviceStatus: statusObj.label,
    status: statusObj,
    parts: mappedParts,
    fuelEfficiency: null,
    costPerKm: null,
    engine: vehicle.nickname
      ? `${vehicle.nickname}${vehicle.plate ? ` • ${vehicle.plate}` : ""}`
      : vehicle.plate || null,
  };
}

export function mapBackendServiceLog(log) {
  const isoDate = log.serviceDate ? String(log.serviceDate).slice(0, 10) : "";
  return {
    id: log.id,
    vehicleId: log.vehicleId,
    vehiclePartId: log.vehiclePartId,
    rawDate: isoDate,
    date: formatIsoDateDisplay(isoDate),
    odo: log.odometerAtService,
    category: SERVICE_CATEGORY_TO_UI[log.category] || log.category,
    status: SERVICE_STATUS_TO_UI[log.status] || log.status,
    part: log.part,
    workshop: log.workshop,
    cost: Number(log.cost) || 0,
    isWarrantyClaim: Boolean(log.isWarrantyClaim),
    notes: log.notes || "",
  };
}

export function mapBackendFuelLog(log, previousOdometer = null) {
  const isoDate = log.refuelDate ? String(log.refuelDate).slice(0, 10) : "";
  const formattedDate = formatIsoDateDisplay(isoDate);
  const mileage =
    typeof previousOdometer === "number" &&
    log.odometerAtRefuel >= previousOdometer
      ? log.odometerAtRefuel - previousOdometer
      : null;

  return {
    id: log.id,
    vehicleId: log.vehicleId,
    rawDate: isoDate,
    date: formattedDate,
    shortDate: formattedDate.split(" ").slice(0, 2).join(" "),
    odometer: log.odometerAtRefuel,
    mileage,
    fuelType: log.fuelType,
    fuelOctaneVariant:
      log.fuelType === "Pertalite" || log.fuelType === "Dexlite"
        ? "warning"
        : "accent",
    volume: Number(log.liters) || 0,
    price: Number(log.totalCost) || 0,
    efficiency:
      log.fuelEfficiency !== null && log.fuelEfficiency !== undefined
        ? Number(log.fuelEfficiency)
        : null,
    isFullTank: Boolean(log.isFullTank),
    status: log.isFullTank ? "Full Tank" : "Partial Fill",
  };
}

export function toFuelLogPayload(formData, vehicleId) {
  const payload = {
    fuelType: String(formData.fuelType || "").trim(),
    liters: Number(formData.volume ?? formData.liters) || 0,
    totalCost: Number(formData.price ?? formData.totalCost) || 0,
    odometerAtRefuel: Number(formData.odometer ?? formData.odometerAtRefuel) || 0,
    isFullTank:
      typeof formData.isFullTank === "boolean"
        ? formData.isFullTank
        : formData.status === "Full Tank",
    refuelDate: formData.rawDate || formData.date,
  };

  if (vehicleId) {
    payload.vehicleId = vehicleId;
  }

  return payload;
}

export function toCreateVehiclePayload(formData) {
  const payload = {
    brand: String(formData.brand || "").trim(),
    model: String(formData.model || "").trim(),
    type: formData.type === "Motorcycle" ? "MOTORCYCLE" : "CAR",
    initialOdometer: Number(formData.odometer) || 0,
  };

  if (formData.nickname && String(formData.nickname).trim()) {
    payload.nickname = String(formData.nickname).trim();
  }
  if (formData.year !== null && formData.year !== undefined && formData.year !== "") {
    payload.year = Number(formData.year);
  }
  if (formData.plate && String(formData.plate).trim()) {
    payload.plate = String(formData.plate).trim();
  }
  if (
    formData.tankCapacity !== null &&
    formData.tankCapacity !== undefined &&
    formData.tankCapacity !== ""
  ) {
    payload.tankCapacity = Number(formData.tankCapacity);
  }

  return payload;
}

export function toUpdateVehiclePayload(formData) {
  const payload = {
    brand: String(formData.brand || "").trim(),
    model: String(formData.model || "").trim(),
    type: formData.type === "Motorcycle" ? "MOTORCYCLE" : "CAR",
    currentOdometer: Number(formData.odometer) || 0,
  };

  if (formData.nickname !== undefined && formData.nickname !== null) {
    const trimmed = String(formData.nickname).trim();
    if (trimmed) payload.nickname = trimmed;
  }
  if (formData.year !== null && formData.year !== undefined && formData.year !== "") {
    payload.year = Number(formData.year);
  }
  if (formData.plate !== undefined && formData.plate !== null) {
    const trimmed = String(formData.plate).trim();
    if (trimmed) payload.plate = trimmed;
  }
  if (
    formData.tankCapacity !== null &&
    formData.tankCapacity !== undefined &&
    formData.tankCapacity !== ""
  ) {
    payload.tankCapacity = Number(formData.tankCapacity);
  }

  return payload;
}

export function mapServiceCategoryToUi(category) {
  return SERVICE_CATEGORY_TO_UI[category] || "Routine Maintenance";
}

export function toServiceLogPayload(formData, vehicleId) {
  const payload = {
    serviceDate: formData.rawDate || formData.date,
    odometerAtService: Number(formData.odo) || 0,
    category:
      SERVICE_CATEGORY_TO_API[formData.category] || "ROUTINE_MAINTENANCE",
    part: String(formData.part || "").trim(),
    workshop: String(formData.workshop || "").trim(),
    cost: Number(formData.cost) || 0,
  };

  const intervalKm = Number(formData.partIntervalKm);
  if (Number.isInteger(intervalKm) && intervalKm >= 100) {
    payload.partIntervalKm = intervalKm;
  }

  if (vehicleId) {
    payload.vehicleId = vehicleId;
  }

  return payload;
}

const ACCESS_TOKEN_STORAGE_KEY = "garasiu_access_token";
let pendingTokenSync = null;

function getStoredAccessToken() {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(ACCESS_TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

function setStoredAccessToken(token) {
  if (typeof window === "undefined") return;
  try {
    if (token) {
      window.localStorage.setItem(ACCESS_TOKEN_STORAGE_KEY, token);
    } else {
      window.localStorage.removeItem(ACCESS_TOKEN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage access errors
  }
}

async function ensureAccessToken() {
  const cached = getStoredAccessToken();
  if (cached || typeof window === "undefined") return cached;

  if (!pendingTokenSync) {
    pendingTokenSync = fetch("/api/auth/me", { credentials: "include" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        const token = data?.accessToken || null;
        if (token) setStoredAccessToken(token);
        return token;
      })
      .catch(() => null)
      .finally(() => {
        pendingTokenSync = null;
      });
  }

  return pendingTokenSync;
}

async function request(path, options = {}) {
  const { redirectOnUnauthorized = true, ...fetchOptions } = options;
  const token = await ensureAccessToken();
  const authHeaders = token ? { Authorization: `Bearer ${token}` } : {};

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...fetchOptions,
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        ...authHeaders,
        ...(fetchOptions.headers || {}),
      },
    });
  } catch {
    const networkError = new Error(
      "Unable to connect to the GarasiU service. Please check your internet connection and try again."
    );
    networkError.status = 0;
    throw networkError;
  }

  const text = await response.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }

  if (response.status === 401 && typeof window !== "undefined") {
    if (redirectOnUnauthorized) {
      setStoredAccessToken(null);
      await fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
      window.location.assign("/sign-in");
      throw new Error("Session expired or unauthorized. Redirecting to login...");
    }

    const authError = new Error(
      "Your driving session has ended. Please start Ignition again."
    );
    authError.status = 401;
    throw authError;
  }

  if (!response.ok) {
    const message = Array.isArray(data?.message)
      ? data.message.join(", ")
      : data?.message || `Something went wrong. Please try again. ${response.status}`;
    const apiError = new Error(message);
    apiError.status = response.status;
    throw apiError;
  }

  return data;
}

export const authApi = {
  async login({ email, password, rememberMe = false }) {
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password, rememberMe }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data?.message || "Invalid email or password");
    }
    if (data?.accessToken) {
      setStoredAccessToken(data.accessToken);
    }
    return data;
  },
  async signup({ fullName, email, password }) {
    const res = await fetch("/api/auth/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fullName, email, password }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data?.message || "Failed to create account");
    }
    if (data?.accessToken) {
      setStoredAccessToken(data.accessToken);
    }
    return data;
  },
  async logout() {
    setStoredAccessToken(null);
    await fetch("/api/auth/logout", { method: "POST" });
  },
  async me() {
    const res = await fetch("/api/auth/me", { credentials: "include" });
    const data = await res.json().catch(() => ({}));
    if (res.status === 401 && typeof window !== "undefined") {
      setStoredAccessToken(null);
      await fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
      window.location.assign("/auth");
      throw new Error("Session expired or unauthorized.");
    }
    if (!res.ok) {
      throw new Error(data?.message || "Failed to load user profile");
    }
    if (data?.accessToken) {
      setStoredAccessToken(data.accessToken);
    }
    return data.user || null;
  },
};

export const vehiclesApi = {
  async getAll() {
    const data = await request("/vehicles");
    return Array.isArray(data) ? data.map(mapBackendVehicle) : [];
  },
  async getOne(id) {
    const data = await request(`/vehicles/${id}`);
    return mapBackendVehicle(data);
  },
  async create(formData) {
    const payload = toCreateVehiclePayload(formData);
    const data = await request("/vehicles", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    return mapBackendVehicle(data);
  },
  async update(id, formData) {
    const payload = toUpdateVehiclePayload(formData);
    const data = await request(`/vehicles/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
    return mapBackendVehicle(data);
  },
  async remove(id) {
    return request(`/vehicles/${id}`, {
      method: "DELETE",
    });
  },
};

export const serviceLogsApi = {
  async getAll(vehicleId) {
    const query = vehicleId
      ? `?vehicleId=${encodeURIComponent(vehicleId)}`
      : "";
    const data = await request(`/service-logs${query}`);
    return Array.isArray(data) ? data.map(mapBackendServiceLog) : [];
  },
  async create(vehicleId, formData) {
    const payload = toServiceLogPayload(formData, vehicleId);
    const data = await request("/service-logs", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    return mapBackendServiceLog(data);
  },
  async update(id, formData) {
    const payload = toServiceLogPayload(formData);
    const data = await request(`/service-logs/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
    return mapBackendServiceLog(data);
  },
  async remove(id) {
    return request(`/service-logs/${id}`, {
      method: "DELETE",
    });
  },
};

export const fuelLogsApi = {
  async getAll(vehicleId) {
    const query = vehicleId
      ? `?vehicleId=${encodeURIComponent(vehicleId)}`
      : "";
    const data = await request(`/fuel-logs${query}`);
    if (!Array.isArray(data)) return [];

    // Hitung selisih jarak (mileage) antar pengisian per kendaraan (data terurut terbaru ke terlama)
    return data.map((log, index) => {
      let prevOdo = null;
      for (let j = index + 1; j < data.length; j += 1) {
        if (data[j].vehicleId === log.vehicleId) {
          prevOdo = data[j].odometerAtRefuel;
          break;
        }
      }
      return mapBackendFuelLog(log, prevOdo);
    });
  },
  async create(vehicleId, formData) {
    const payload = toFuelLogPayload(formData, vehicleId);
    const data = await request("/fuel-logs", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    return mapBackendFuelLog(data);
  },
  async update(id, formData) {
    const payload = toFuelLogPayload(formData);
    const data = await request(`/fuel-logs/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
    return mapBackendFuelLog(data);
  },
  async remove(id) {
    return request(`/fuel-logs/${id}`, {
      method: "DELETE",
    });
  },
};

export const aiApi = {
  async parseService({ rawText, vehicleId }) {
    const payload = { rawText };
    if (vehicleId) {
      payload.vehicleId = vehicleId;
    }

    return request("/ai/parse-service", {
      method: "POST",
      body: JSON.stringify(payload),
      redirectOnUnauthorized: false,
    });
  },
};
