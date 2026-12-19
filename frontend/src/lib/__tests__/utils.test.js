import { validateFuelForm, calculateFuelSummary } from "@/lib/utils";

/**
 * Unit Tests — GarasiU Pure JavaScript Utilities
 * Mengikuti pola Arrange–Act–Assert (AAA).
 */
describe("validateFuelForm (Validasi Input Form BBM)", () => {
  it("meloloskan input form BBM yang valid (happy path)", () => {
    // Arrange
    const validInput = {
      date: "2026-12-05",
      odometer: "45250",
      volume: "32.5",
      price: "422500",
    };

    // Act
    const result = validateFuelForm(validInput);

    // Assert
    expect(result).toEqual({
      isValid: true,
      error: "",
      data: {
        date: "2026-12-05",
        odometer: 45250,
        volume: 32.5,
        price: 422500,
      },
    });
  });

  it("menerima nilai batas minimum odometer 0 dan harga Rp 1.000 (boundary case)", () => {
    // Arrange
    const boundaryInput = {
      date: " 2026-12-05 ",
      odometer: 0,
      volume: 0.5,
      price: 1000,
    };

    // Act
    const result = validateFuelForm(boundaryInput);

    // Assert
    expect(result.isValid).toBe(true);
    expect(result.error).toBe("");
    expect(result.data).toEqual({
      date: "2026-12-05",
      odometer: 0,
      volume: 0.5,
      price: 1000,
    });
  });

  it("menolak input tidak valid seperti volume <= 0 atau harga < Rp 1.000 (invalid input)", () => {
    // Arrange
    const invalidVolumeInput = {
      date: "2026-12-05",
      odometer: "12000",
      volume: "0",
      price: "50000",
    };
    const invalidPriceInput = {
      date: "2026-12-05",
      odometer: "12000",
      volume: "10",
      price: "500",
    };
    const negativeOdoInput = {
      date: "2026-12-05",
      odometer: "-10",
      volume: "10",
      price: "150000",
    };

    // Act
    const resVolume = validateFuelForm(invalidVolumeInput);
    const resPrice = validateFuelForm(invalidPriceInput);
    const resOdo = validateFuelForm(negativeOdoInput);

    // Assert
    expect(resVolume.isValid).toBe(false);
    expect(resVolume.error).toContain("Volume > 0");
    expect(resPrice.isValid).toBe(false);
    expect(resPrice.error).toContain("Rp 1.000");
    expect(resOdo.isValid).toBe(false);
  });

  it("tidak error/crash saat input null, undefined, atau field wajib kosong (edge case)", () => {
    // Arrange
    const emptyFieldsInput = {
      date: "",
      odometer: "",
      volume: "",
      price: "",
    };

    // Act
    const resNull = validateFuelForm(null);
    const resUndefined = validateFuelForm(undefined);
    const resEmpty = validateFuelForm(emptyFieldsInput);

    // Assert
    expect(resNull.isValid).toBe(false);
    expect(resUndefined.isValid).toBe(false);
    expect(resEmpty.isValid).toBe(false);
  });
});

describe("calculateFuelSummary (Perhitungan Efisiensi & Biaya BBM)", () => {
  it("menghitung rata-rata efisiensi (km/L), biaya per km, dan total pengeluaran dengan benar (happy path)", () => {
    // Arrange
    const sampleLogs = [
      { efficiency: 12.5, mileage: 400, price: 400000, volume: 32 },
      { efficiency: 11.5, mileage: 350, price: 350000, volume: 30.43 },
    ];

    // Act
    const summary = calculateFuelSummary(sampleLogs);

    // Assert
    expect(summary).toEqual({
      avgEfficiency: 12,
      totalMileage: 750,
      costPerKm: 1000,
      totalSpend: 750000,
      totalLiters: 62.43,
      validEfficiencyCount: 2,
    });
  });

  it("mengembalikan nilai default 0 tanpa crash saat data kosong atau null/undefined (edge case)", () => {
    // Arrange
    const emptyLogs = [];

    // Act
    const resEmpty = calculateFuelSummary(emptyLogs);
    const resNull = calculateFuelSummary(null);
    const resUndefined = calculateFuelSummary(undefined);

    // Assert
    const expectedZero = {
      avgEfficiency: 0,
      totalMileage: 0,
      costPerKm: 0,
      totalSpend: 0,
      totalLiters: 0,
      validEfficiencyCount: 0,
    };
    expect(resEmpty).toEqual(expectedZero);
    expect(resNull).toEqual(expectedZero);
    expect(resUndefined).toEqual(expectedZero);
  });

  it("tidak menghasilkan NaN atau Infinity saat totalMileage = 0 pada pengisian pertama (boundary case)", () => {
    // Arrange
    const baselineLog = [
      { efficiency: null, mileage: 0, price: 325000, volume: 25 },
    ];

    // Act
    const summary = calculateFuelSummary(baselineLog);

    // Assert
    expect(summary.avgEfficiency).toBe(0);
    expect(summary.costPerKm).toBe(0);
    expect(Number.isNaN(summary.costPerKm)).toBe(false);
    expect(Number.isFinite(summary.costPerKm)).toBe(true);
    expect(summary.totalSpend).toBe(325000);
    expect(summary.totalLiters).toBe(25);
    expect(summary.validEfficiencyCount).toBe(0);
  });

  it("mengabaikan nilai negatif/tidak valid pada entri log yang rusak (invalid input)", () => {
    // Arrange
    const mixedLogs = [
      null,
      { efficiency: -5, mileage: -100, price: -50000, volume: -10 },
      { efficiency: 14.2, mileage: 284, price: 284000, volume: 20 },
    ];

    // Act
    const summary = calculateFuelSummary(mixedLogs);

    // Assert
    expect(summary).toEqual({
      avgEfficiency: 14.2,
      totalMileage: 284,
      costPerKm: 1000,
      totalSpend: 284000,
      totalLiters: 20,
      validEfficiencyCount: 1,
    });
  });
});
