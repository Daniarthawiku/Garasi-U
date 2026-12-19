"use client";

import { memo, useMemo, useState } from "react";
import Icon from "@/components/shared/atoms/Icon";
import FuelLogRow from "../molecules/FuelLogRow";

/**
 * [Atomic Design: ORGANISM — Fuel Log]
 * FuelLogTable — Tabel riwayat pengisian BBM dengan filter dan pagination client-side
 * agar tidak merender seluruh baris data sekaligus.
 */
function FuelLogTable({
  title = "Fuel Log History",
  subtitle = "Back-to-back fuel-up logs that crunch your exact mileage",
  logs = [],
  totalLogsCount = 0,
  activeFilter = "ALL",
  onFilterChange,
  onExportCsv,
  onEditRecord,
  onDeleteRecord,
  optimalThreshold = 11.5,
  pageSize = 5,
}) {
  const [currentPage, setCurrentPage] = useState(1);

  const totalPages = Math.max(1, Math.ceil(logs.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * pageSize;

  const paginatedLogs = useMemo(
    () => logs.slice(startIndex, startIndex + pageSize),
    [logs, startIndex, pageSize]
  );

  const pageNumbers = useMemo(
    () => Array.from({ length: totalPages }, (_, idx) => idx + 1),
    [totalPages]
  );

  const handleFilterSelect = (nextFilter) => {
    setCurrentPage(1);
    if (onFilterChange) onFilterChange(nextFilter);
  };

  const showingFrom = logs.length === 0 ? 0 : startIndex + 1;
  const showingTo = Math.min(startIndex + pageSize, logs.length);

  return (
    <section className="flex flex-col overflow-hidden rounded-lg border border-line-subtle bg-surface-raised">
      <div className="flex flex-col gap-4 border-b border-line-subtle p-6 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="font-heading text-xl font-bold text-ink-primary">
              {title}
            </h2>
          </div>
          <p className="font-body text-xs text-ink-muted">{subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex rounded border border-line-subtle bg-surface-base p-0.5">
            <button
              type="button"
              onClick={() => handleFilterSelect("ALL")}
              className={`cursor-pointer rounded px-3 py-1.5 font-mono text-xs transition-colors ${
                activeFilter === "ALL"
                  ? "border border-line-subtle bg-action font-semibold text-surface-overlay"
                  : "border-0 bg-transparent text-ink-secondary hover:text-ink-primary"
              }`}
            >
              ALL ({totalLogsCount})
            </button>
            <button
              type="button"
              onClick={() => handleFilterSelect("FULL_TANK")}
              className={`cursor-pointer rounded px-3 py-1.5 font-mono text-xs transition-colors ${
                activeFilter === "FULL_TANK"
                  ? "border border-line-subtle bg-action font-semibold text-surface-overlay"
                  : "border-0 bg-transparent text-ink-secondary hover:text-ink-primary"
              }`}
            >
              Only Full-Tank
            </button>
          </div>

          <button
            type="button"
            onClick={onExportCsv}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded border border-line-subtle bg-action px-3 py-1.5 font-mono text-xs font-semibold text-canvas transition-all duration-200 hover:border-line-bright hover:bg-action-hover"
          >
            <Icon name="file_download" size={16} />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-line-subtle bg-surface-base font-mono text-[11px] tracking-[0.05em] text-ink-muted uppercase">
              <th className="px-4 py-3 font-semibold">Date</th>
              <th className="px-4 py-3 font-semibold">Odometer</th>
              <th className="px-4 py-3 font-semibold">Mileage</th>
              <th className="px-4 py-3 font-semibold">Fuel Type</th>
              <th className="px-4 py-3 text-right font-semibold">Volume (L)</th>
              <th className="px-4 py-3 text-right font-semibold">Price (Rp)</th>
              <th className="px-4 py-3 text-right font-semibold">Efficiency</th>
              <th className="px-4 py-3 text-center font-semibold">Status</th>
              <th className="px-4 py-3 text-center font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody className="font-mono text-[13px]">
            {paginatedLogs.length === 0 ? (
              <tr>
                <td
                  colSpan={9}
                  className="py-8 text-center font-mono text-xs text-ink-muted"
                >
                  No fuel log records found for this filter yet.
                </td>
              </tr>
            ) : (
              paginatedLogs.map((log, index) => (
                <FuelLogRow
                  key={log.id}
                  id={log.id}
                  date={log.date}
                  odometer={log.odometer}
                  mileage={log.mileage}
                  fuelType={log.fuelType}
                  fuelOctaneVariant={log.fuelOctaneVariant}
                  volume={log.volume}
                  price={log.price}
                  efficiency={log.efficiency}
                  isOptimalEfficiency={
                    typeof log.efficiency === "number" &&
                    log.efficiency >= optimalThreshold
                  }
                  status={log.status}
                  isLatest={safePage === 1 && index === 0}
                  onEdit={onEditRecord}
                  onDelete={onDeleteRecord}
                />
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="flex flex-col gap-3 border-t border-line-subtle bg-surface-base px-6 py-4 font-mono text-xs text-ink-muted md:flex-row md:items-center md:justify-between">
        <div className="flex w-full flex-wrap items-center justify-between gap-4">
          <span>
            Showing{" "}
            <strong className="text-ink-primary">
              {logs.length === 0 ? 0 : `${showingFrom}–${showingTo}`}
            </strong>{" "}
            of <strong className="text-ink-primary">{logs.length}</strong>{" "}
            {logs.length !== totalLogsCount
              ? `filtered (${totalLogsCount} total)`
              : "history log"}
          </span>
          <div className="inline-flex items-center gap-1">
            <button
              type="button"
              aria-label="Previous page"
              disabled={safePage <= 1}
              onClick={() => setCurrentPage(Math.max(1, safePage - 1))}
              className={`rounded border border-line-subtle px-2.5 py-1 font-mono transition-colors ${
                safePage <= 1
                  ? "cursor-not-allowed bg-surface-overlay text-ink-muted opacity-50"
                  : "cursor-pointer bg-transparent text-ink-secondary hover:bg-surface-overlay hover:text-ink-primary"
              }`}
            >
              «
            </button>
            {pageNumbers.map((pageNum) => (
              <button
                key={pageNum}
                type="button"
                aria-current={pageNum === safePage ? "page" : undefined}
                onClick={() => setCurrentPage(pageNum)}
                className={`cursor-pointer rounded border px-2.5 py-1 font-mono transition-colors ${
                  pageNum === safePage
                    ? "border-action bg-action font-bold text-canvas"
                    : "border-line-subtle bg-transparent text-ink-secondary hover:bg-surface-overlay hover:text-ink-primary"
                }`}
              >
                {pageNum}
              </button>
            ))}
            <button
              type="button"
              aria-label="Next page"
              disabled={safePage >= totalPages}
              onClick={() => setCurrentPage(Math.min(totalPages, safePage + 1))}
              className={`rounded border border-line-subtle px-2.5 py-1 font-mono transition-colors ${
                safePage >= totalPages
                  ? "cursor-not-allowed bg-surface-overlay text-ink-muted opacity-50"
                  : "cursor-pointer bg-transparent text-ink-secondary hover:bg-surface-overlay hover:text-ink-primary"
              }`}
            >
              »
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

export default memo(FuelLogTable);

