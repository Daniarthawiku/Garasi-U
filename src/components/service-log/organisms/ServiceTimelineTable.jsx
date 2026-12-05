"use client";

import { memo, useMemo, useState } from "react";
import Icon from "@/components/shared/atoms/Icon";
import ServiceCategoryFilter from "../molecules/ServiceCategoryFilter";
import ServiceTableRow from "../molecules/ServiceTableRow";

/**
 * [Atomic Design: ORGANISM — Service Log]
 * ServiceTimelineTable — Tabel riwayat servis dengan pencarian ter-debounce,
 * filter kategori, dan pagination client-side agar hemat DOM.
 */
function ServiceTimelineTable({
  title = "Service Timeline",
  records = [],
  totalRecordsCount = 0,
  categories,
  activeCategory = "All",
  onCategoryChange,
  searchQuery = "",
  onSearchChange,
  onEditRecord,
  onDeleteRecord,
  pageSize = 5,
}) {
  const [currentPage, setCurrentPage] = useState(1);

  const totalPages = Math.max(1, Math.ceil(records.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * pageSize;

  const paginatedRecords = useMemo(
    () => records.slice(startIndex, startIndex + pageSize),
    [records, startIndex, pageSize]
  );

  const pageNumbers = useMemo(
    () => Array.from({ length: totalPages }, (_, idx) => idx + 1),
    [totalPages]
  );

  const handleCategorySelect = (categoryId) => {
    setCurrentPage(1);
    if (onCategoryChange) onCategoryChange(categoryId);
  };

  const handleSearchInput = (e) => {
    setCurrentPage(1);
    if (onSearchChange) onSearchChange(e.target.value);
  };

  const showingFrom = records.length === 0 ? 0 : startIndex + 1;
  const showingTo = Math.min(startIndex + pageSize, records.length);

  return (
    <section className="flex flex-col overflow-hidden rounded-lg border border-line-subtle bg-surface-raised">
      <div className="flex flex-col gap-4 border-b border-line-subtle bg-surface-base p-6 lg:flex-row lg:items-center lg:justify-between">
        <h3 className="m-0 flex items-center gap-2 font-heading text-base font-bold tracking-tight text-ink-primary">
          <Icon name="history_edu" size={20} className="text-action" />
          <span>{title}</span>
        </h3>

        <div className="flex flex-wrap items-center gap-3">
          {onSearchChange && (
            <div className="relative print:hidden">
              <input
                type="search"
                value={searchQuery}
                onChange={handleSearchInput}
                aria-label="Search service history by part or workshop"
                placeholder="Search part or workshop..."
                className="w-full min-w-[200px] rounded border border-line-subtle bg-canvas px-3 py-1.5 font-mono text-xs text-ink-primary placeholder:text-ink-muted focus:border-action focus:outline-none sm:w-56"
              />
            </div>
          )}
          <ServiceCategoryFilter
            categories={categories}
            activeCategory={activeCategory}
            onCategoryChange={handleCategorySelect}
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left align-middle">
          <thead>
            <tr className="border-b border-line-subtle bg-surface-base font-mono text-xs font-semibold tracking-wider text-ink-muted uppercase">
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Odometer</th>
              <th className="px-4 py-3">Category &amp; Status</th>
              <th className="min-w-[280px] px-4 py-3">Work &amp; Parts</th>
              <th className="px-4 py-3">Workshop</th>
              <th className="px-4 py-3 text-right">Cost (Rp)</th>
              <th className="px-4 py-3 text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="font-mono text-[13px] text-ink-secondary">
            {paginatedRecords.length === 0 ? (
              <tr>
                <td
                  colSpan={7}
                  className="py-8 text-center font-mono text-xs text-ink-muted"
                >
                  No service records found matching your filter.
                </td>
              </tr>
            ) : (
              paginatedRecords.map((item) => (
                <ServiceTableRow
                  key={item.id}
                  id={item.id}
                  date={item.date}
                  odo={item.odo}
                  category={item.category}
                  status={item.status}
                  part={item.part}
                  workshop={item.workshop}
                  cost={item.cost}
                  onEdit={onEditRecord}
                  onDelete={onDeleteRecord}
                />
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="flex flex-col items-center gap-3 border-t border-line-subtle bg-surface-base px-6 py-4 font-mono text-xs text-ink-muted sm:flex-row sm:justify-between">
        <span>
          Showing{" "}
          <b className="text-ink-primary">
            {records.length === 0 ? 0 : `${showingFrom}–${showingTo}`}
          </b>{" "}
          of <b className="text-ink-primary">{records.length}</b>{" "}
          {records.length !== totalRecordsCount
            ? `filtered (${totalRecordsCount} total)`
            : "verified service entries"}
        </span>

        <nav aria-label="Service log pages" className="print:hidden">
          <ul className="m-0 flex list-none items-center gap-1 p-0">
            <li>
              <button
                type="button"
                aria-label="Previous"
                disabled={safePage <= 1}
                onClick={() => setCurrentPage(Math.max(1, safePage - 1))}
                className={`flex h-8 w-8 items-center justify-center rounded border border-line-subtle bg-transparent transition-colors ${
                  safePage <= 1
                    ? "cursor-not-allowed text-ink-muted opacity-50"
                    : "cursor-pointer text-ink-secondary hover:bg-surface-overlay hover:text-ink-primary"
                }`}
              >
                <Icon name="chevron_left" size={18} />
              </button>
            </li>
            {pageNumbers.map((pageNum) => (
              <li key={pageNum}>
                <button
                  type="button"
                  aria-current={pageNum === safePage ? "page" : undefined}
                  onClick={() => setCurrentPage(pageNum)}
                  className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded border font-mono text-[13px] transition-colors ${
                    pageNum === safePage
                      ? "border-action bg-action font-bold text-canvas"
                      : "border-line-subtle bg-transparent text-ink-secondary hover:bg-surface-overlay hover:text-ink-primary"
                  }`}
                >
                  {pageNum}
                </button>
              </li>
            ))}
            <li>
              <button
                type="button"
                aria-label="Next"
                disabled={safePage >= totalPages}
                onClick={() =>
                  setCurrentPage(Math.min(totalPages, safePage + 1))
                }
                className={`flex h-8 w-8 items-center justify-center rounded border border-line-subtle bg-transparent transition-colors ${
                  safePage >= totalPages
                    ? "cursor-not-allowed text-ink-muted opacity-50"
                    : "cursor-pointer text-ink-secondary hover:bg-surface-overlay hover:text-ink-primary"
                }`}
              >
                <Icon name="chevron_right" size={18} />
              </button>
            </li>
          </ul>
        </nav>
      </div>
    </section>
  );
}

export default memo(ServiceTimelineTable);

