"use client";

import { useState } from "react";
import Link from "next/link";
import Icon from "@/components/shared/atoms/Icon";
import { aiApi, mapServiceCategoryToUi } from "@/lib/api";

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

export function formatDateDisplay(dateStr) {
  if (!dateStr) return "";
  const parts = dateStr.split("-");
  if (parts.length === 3) {
    const year = parts[0];
    const monthIndex = parseInt(parts[1], 10) - 1;
    const day = parts[2];
    return `${day} ${MONTHS[monthIndex]} ${year}`;
  }
  return dateStr;
}

const EMPTY_SERVICE_FORM = {
  date: "",
  odo: "",
  category: "Routine Maintenance",
  workshop: "",
  part: "",
  cost: "",
  partIntervalKm: "",
};

function getInitialServiceForm(initialData) {
  if (!initialData) return EMPTY_SERVICE_FORM;
  return {
    date: initialData.rawDate || "",
    odo:
      initialData.odo !== null && initialData.odo !== undefined
        ? String(initialData.odo)
        : "",
    category: initialData.category || "Routine Maintenance",
    workshop: initialData.workshop || "",
    part: initialData.part || "",
    cost:
      initialData.cost !== null && initialData.cost !== undefined
        ? String(initialData.cost)
        : "",
    partIntervalKm:
      initialData.partIntervalKm !== null &&
      initialData.partIntervalKm !== undefined
        ? String(initialData.partIntervalKm)
        : "",
  };
}

/**
 * [Atomic Design: ORGANISM — Service Log]
 * RecordServiceModal — Modal form tambah & edit riwayat servis
 * lengkap dengan AI Quick-Fill (Human-in-the-Loop).
 */
export default function RecordServiceModal({
  isOpen = false,
  onClose,
  onSubmit,
  vehicleId = "",
  vehicleName = "",
  initialData = null,
}) {
  const isEditMode = Boolean(initialData?.id);
  const [formData, setFormData] = useState(() =>
    getInitialServiceForm(initialData)
  );
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // AI Quick-Fill states (Human-in-the-Loop — tidak pernah auto-submit ke DB)
  const [aiRawText, setAiRawText] = useState("");
  const [isParsingAi, setIsParsingAi] = useState(false);
  const [aiError, setAiError] = useState("");
  const [aiErrorStatus, setAiErrorStatus] = useState(null);
  const [aiDraftInfo, setAiDraftInfo] = useState(null);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleCancel = () => {
    setErrorMessage("");
    setAiError("");
    setAiErrorStatus(null);
    if (onClose) onClose();
  };

  const handleGenerateAiDraft = async () => {
    const trimmed = aiRawText.trim();
    if (trimmed.length < 5) {
      setAiError(
        "Masukkan catatan servis minimal 5 karakter agar AI dapat mengekstrak draf."
      );
      setAiErrorStatus(400);
      return;
    }

    try {
      setIsParsingAi(true);
      setAiError("");
      setAiErrorStatus(null);
      setErrorMessage("");

      const response = await aiApi.parseService({
        rawText: trimmed,
        vehicleId: vehicleId || undefined,
      });

      const draftData = response?.data;
      if (!draftData || typeof draftData !== "object") {
        throw new Error(
          "Format respons AI tidak dikenali. Silakan isi form secara manual."
        );
      }

      setFormData((prev) => ({
        ...prev,
        date: draftData.serviceDate || prev.date,
        odo:
          draftData.odometerAtService !== null &&
          draftData.odometerAtService !== undefined
            ? String(draftData.odometerAtService)
            : prev.odo,
        category: mapServiceCategoryToUi(draftData.category),
        workshop: draftData.workshop || prev.workshop,
        part: draftData.partName || prev.part,
        cost:
          draftData.cost !== null && draftData.cost !== undefined
            ? String(draftData.cost)
            : prev.cost,
        partIntervalKm:
          draftData.recommendedIntervalKm !== null &&
          draftData.recommendedIntervalKm !== undefined
            ? String(draftData.recommendedIntervalKm)
            : prev.partIntervalKm,
      }));

      setAiDraftInfo({
        warning: response?.warning || null,
      });
    } catch (err) {
      setAiError(
        err?.message ||
          "Gagal memproses draf AI. Silakan coba lagi atau isi form secara manual."
      );
      setAiErrorStatus(err?.status ?? null);
    } finally {
      setIsParsingAi(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { date, odo, category, workshop, part, cost, partIntervalKm } =
      formData;

    if (
      !date.trim() ||
      !String(odo).trim() ||
      !part.trim() ||
      !workshop.trim() ||
      !String(cost).trim() ||
      Number(cost) <= 0
    ) {
      setErrorMessage(
        "Alert: Please fill in all input fields (Date, Odometer, Category, Component, Workshop, and Cost > 0) correctly!"
      );
      return;
    }

    const parsedInterval = String(partIntervalKm).trim()
      ? Number(partIntervalKm)
      : undefined;
    if (
      parsedInterval !== undefined &&
      (!Number.isInteger(parsedInterval) || parsedInterval < 100)
    ) {
      setErrorMessage(
        "Alert: Recommended Service Interval must be a whole number of at least 100 km."
      );
      return;
    }

    const servicePayload = {
      ...(initialData || {}),
      rawDate: date.trim(),
      date: formatDateDisplay(date.trim()),
      odo: Number(odo),
      category,
      status: initialData?.status || "Verified",
      part: part.trim(),
      workshop: workshop.trim(),
      cost: Number(cost),
      ...(parsedInterval !== undefined
        ? { partIntervalKm: parsedInterval }
        : {}),
    };

    try {
      setIsSubmitting(true);
      setErrorMessage("");
      if (onSubmit) {
        await onSubmit(servicePayload);
      }
      setFormData(EMPTY_SERVICE_FORM);
      setAiRawText("");
      setAiDraftInfo(null);
      if (onClose) onClose();
    } catch (err) {
      setErrorMessage(err?.message || "Failed to save service record.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      id="formServiceContainer"
      className="fixed inset-0 z-50 overflow-y-auto bg-canvas/80 backdrop-blur-sm print:hidden"
    >
      <div
        id="modalBackdrop"
        onClick={(e) => e.target.id === "modalBackdrop" && handleCancel()}
        className="flex min-h-full items-center justify-center p-4"
      >
        <div
          role="dialog"
          aria-modal="true"
          className="w-full max-w-2xl rounded-xl border border-line-bright bg-surface-raised p-4 shadow-2xl sm:p-6"
        >
          <div className="mb-4 flex items-center justify-between gap-2 border-b border-line-subtle pb-3">
            <div className="flex min-w-0 items-center gap-2">
              <Icon name="build_circle" size={20} className="text-action" />
              <h3 className="m-0 truncate font-heading text-base font-bold text-ink-primary sm:text-lg">
                {isEditMode ? "Edit Service Record" : "Record New Service"}{" "}
                {vehicleName ? `— ${vehicleName}` : ""}
              </h3>
            </div>
            <button
              type="button"
              onClick={handleCancel}
              aria-label="Close modal"
              className="cursor-pointer rounded border border-line-subtle p-1 text-ink-secondary hover:border-line-bright hover:text-ink-primary"
            >
              <Icon name="close" size={18} />
            </button>
          </div>

          {/* AI Quick-Fill Panel (Human-in-the-Loop) */}
          {!isEditMode && (
            <section
              aria-label="AI Quick-Fill Service Log"
              className="mb-4 rounded-lg border border-[#263040] bg-[#0A0D12] p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className="inline-block h-2 w-2 rounded-full bg-[#38BDF8] shadow-[0_0_8px_#38BDF8]"
                  />
                  <label
                    htmlFor="aiRawText"
                    className="font-mono text-[11px] font-semibold tracking-widest text-[#38BDF8] uppercase"
                  >
                    AI ASSIST // QUICK-FILL DRAFT
                  </label>
                </div>
                <span className="font-mono text-[11px] text-ink-muted">
                  {aiRawText.length}/500
                </span>
              </div>

              <textarea
                id="aiRawText"
                name="aiRawText"
                rows={3}
                maxLength={500}
                value={aiRawText}
                disabled={isParsingAi}
                onChange={(e) => {
                  setAiRawText(e.target.value);
                  if (aiError) {
                    setAiError("");
                    setAiErrorStatus(null);
                  }
                }}
                placeholder="Contoh: Ganti oli Motul 10W-40 di Bengkel Jaya habis 185rb pas km 14500 tanggal 12 Des 2026"
                className="mt-2.5 w-full resize-none rounded border border-[#263040] bg-[#0D1117] px-3 py-2.5 font-body text-xs leading-relaxed text-ink-primary placeholder:text-ink-muted focus:border-[#38BDF8] focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
              />

              <div className="mt-3 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                <p className="m-0 font-mono text-[11px] text-ink-muted">
                  Hasil AI hanya mengisi draf form — tetap perlu konfirmasi
                  sebelum disimpan.
                </p>
                <button
                  type="button"
                  id="btnAiQuickFill"
                  onClick={handleGenerateAiDraft}
                  disabled={isParsingAi || !aiRawText.trim()}
                  className="inline-flex w-full shrink-0 cursor-pointer items-center justify-center gap-2 rounded border border-[#38BDF8]/40 bg-[#38BDF8]/15 px-3.5 py-2 font-heading text-xs font-semibold text-[#38BDF8] transition-colors hover:bg-[#38BDF8]/25 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                >
                  {isParsingAi ? (
                    <Icon name="loader" size={15} className="animate-spin" />
                  ) : (
                    <Icon name="sparkles" size={15} />
                  )}
                  <span>
                    {isParsingAi ? "Memproses Draf..." : "Buat Draf dengan AI"}
                  </span>
                </button>
              </div>

              {aiError && (
                <div
                  role="alert"
                  className="mt-3 flex flex-col gap-2 rounded border border-status-danger/40 bg-status-danger/10 p-3 font-mono text-xs text-status-danger sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-start gap-2">
                    <Icon name="error" size={16} className="mt-0.5" />
                    <span className="leading-relaxed">{aiError}</span>
                  </div>
                  {aiErrorStatus === 401 && (
                    <Link
                      href="/auth"
                      className="inline-flex shrink-0 items-center justify-center rounded border border-status-danger/50 px-2.5 py-1 text-[11px] font-semibold text-status-danger transition-colors hover:bg-status-danger hover:text-canvas"
                    >
                      Login Ulang
                    </Link>
                  )}
                </div>
              )}
            </section>
          )}

          {/* Human-in-the-Loop Draft Verification Banner */}
          {!isEditMode && aiDraftInfo && (
            <div
              role="status"
              className={`mb-4 rounded-lg border p-3 font-mono text-xs leading-relaxed ${
                aiDraftInfo.warning
                  ? "border-status-warning/40 bg-status-warning/10 text-status-warning"
                  : "border-[#38BDF8]/40 bg-[#38BDF8]/10 text-[#38BDF8]"
              }`}
            >
              <div className="flex items-start gap-2">
                <Icon
                  name={aiDraftInfo.warning ? "warning" : "info"}
                  size={16}
                  className="mt-0.5"
                />
                <div className="flex flex-col gap-1">
                  <span className="font-semibold">
                    Draf terisi otomatis oleh AI. Harap periksa kembali angka
                    odometer, biaya, dan detail servis sebelum menekan tombol
                    Simpan.
                  </span>
                  {aiDraftInfo.warning && (
                    <span className="text-[11px] opacity-90">
                      Catatan AI: {aiDraftInfo.warning}
                    </span>
                  )}
                </div>
              </div>
            </div>
          )}

          {errorMessage && (
            <div
              id="errorMsg"
              className="mb-4 rounded border border-status-danger/40 bg-status-danger/15 p-3 font-mono text-xs text-status-danger"
            >
              <div className="flex items-center gap-2">
                <Icon name="error" size={16} />
                <span>{errorMessage}</span>
              </div>
            </div>
          )}

          <form
            id="serviceForm"
            onSubmit={handleSubmit}
            className="grid grid-cols-1 gap-4 md:grid-cols-2"
          >
            <div className="flex flex-col">
              <label
                htmlFor="inputDate"
                className="mb-1.5 font-mono text-xs text-ink-secondary uppercase"
              >
                Date
              </label>
              <input
                type="date"
                id="inputDate"
                name="date"
                value={formData.date}
                onChange={handleChange}
                className="rounded border border-line-subtle bg-canvas px-3 py-2 font-mono text-xs text-ink-primary focus:border-action focus:outline-none"
              />
            </div>

            <div className="flex flex-col">
              <label
                htmlFor="inputOdo"
                className="mb-1.5 font-mono text-xs text-ink-secondary uppercase"
              >
                Odometer (km)
              </label>
              <input
                type="number"
                id="inputOdo"
                name="odo"
                value={formData.odo}
                onChange={handleChange}
                placeholder="Example: 145000"
                className="rounded border border-line-subtle bg-canvas px-3 py-2 font-mono text-xs text-ink-primary placeholder:text-ink-muted focus:border-action focus:outline-none"
              />
            </div>

            <div className="flex flex-col">
              <label
                htmlFor="inputServiceCat"
                className="mb-1.5 font-mono text-xs text-ink-secondary uppercase"
              >
                Service Category
              </label>
              <select
                id="inputServiceCat"
                name="category"
                value={formData.category}
                onChange={handleChange}
                className="rounded border border-line-subtle bg-canvas px-3 py-2 font-mono text-xs text-ink-primary focus:border-action focus:outline-none"
              >
                <option value="Routine Maintenance">Routine Maintenance</option>
                <option value="Unscheduled Repair">Unscheduled Repair</option>
              </select>
            </div>

            <div className="flex flex-col">
              <label
                htmlFor="inputWorkshop"
                className="mb-1.5 font-mono text-xs text-ink-secondary uppercase"
              >
                Workshop Name
              </label>
              <input
                type="text"
                id="inputWorkshop"
                name="workshop"
                value={formData.workshop}
                onChange={handleChange}
                placeholder="Example: Ambatuning Garage"
                className="rounded border border-line-subtle bg-canvas px-3 py-2 font-body text-xs text-ink-primary placeholder:text-ink-muted focus:border-action focus:outline-none"
              />
            </div>

            <div className="flex flex-col md:col-span-2">
              <label
                htmlFor="inputParts"
                className="mb-1.5 font-mono text-xs text-ink-secondary uppercase"
              >
                Parts / Component
              </label>
              <input
                type="text"
                id="inputParts"
                name="part"
                value={formData.part}
                onChange={handleChange}
                placeholder="Example: Engine Oil"
                className="rounded border border-line-subtle bg-canvas px-3 py-2 font-body text-xs text-ink-primary placeholder:text-ink-muted focus:border-action focus:outline-none"
              />
            </div>

            <div className="flex flex-col">
              <label
                htmlFor="inputCost"
                className="mb-1.5 font-mono text-xs text-ink-secondary uppercase"
              >
                Prices (Rp)
              </label>
              <input
                type="number"
                id="inputCost"
                name="cost"
                value={formData.cost}
                onChange={handleChange}
                placeholder="Example: 650000"
                className="rounded border border-line-subtle bg-canvas px-3 py-2 font-mono text-xs text-ink-primary placeholder:text-ink-muted focus:border-action focus:outline-none"
              />
            </div>

            <div className="flex flex-col">
              <label
                htmlFor="inputPartIntervalKm"
                className="mb-1.5 font-mono text-xs text-ink-secondary uppercase"
              >
                Service Interval (km){" "}
                <span className="text-ink-muted normal-case">(optional)</span>
              </label>
              <input
                type="number"
                id="inputPartIntervalKm"
                name="partIntervalKm"
                min="100"
                value={formData.partIntervalKm}
                onChange={handleChange}
                placeholder="Example: 5000"
                className="rounded border border-line-subtle bg-canvas px-3 py-2 font-mono text-xs text-ink-primary placeholder:text-ink-muted focus:border-action focus:outline-none"
              />
            </div>

            <div className="mt-1 flex flex-col-reverse gap-2.5 border-t border-line-subtle pt-3 sm:flex-row sm:justify-end sm:gap-3 md:col-span-2">
              <button
                type="button"
                id="btnCancelForm"
                onClick={handleCancel}
                className="cursor-pointer rounded border border-line-subtle bg-surface-overlay px-4 py-2 font-heading text-sm font-semibold text-ink-secondary transition-colors hover:border-line-bright hover:text-ink-primary"
              >
                Cancel
              </button>
              <button
                type="submit"
                id="btnSubmitService"
                disabled={isSubmitting || isParsingAi}
                className="inline-flex cursor-pointer items-center justify-center gap-2 rounded border-0 bg-action px-5 py-2 font-heading text-sm font-semibold text-canvas transition-all hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Icon name="save" size={18} />
                <span>
                  {isSubmitting
                    ? "Saving..."
                    : isEditMode
                      ? "Save Changes"
                      : "Save Service Record"}
                </span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
