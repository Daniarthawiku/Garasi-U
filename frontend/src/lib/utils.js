/**
 * Pure JavaScript utility functions for GarasiU fuel form validation
 * and fuel efficiency / operating cost calculations.
 */

/**
 * Kontrak Fungsi: validateFuelForm(formData)
 *
 * Yang seharusnya terjadi:
 * - Menerima objek input form BBM ({ date, odometer, volume, price }).
 * - Mengembalikan { isValid: true, error: "", data: { date, odometer, volume, price } }
 *   apabila tanggal terisi, odometer >= 0, volume > 0 (liter), dan harga >= Rp 1.000.
 *
 * Yang tidak seharusnya terjadi:
 * - Tidak boleh melempar error/crash saat formData bernilai null, undefined, atau bukan objek.
 * - Tidak boleh meloloskan input kosong, nilai NaN/Infinity, odometer negatif,
 *   volume <= 0, atau harga < Rp 1.000; harus mengembalikan { isValid: false, error: "..." }.
 */
export function validateFuelForm(formData) {
  const defaultError =
    "Please fill in all fields (Date, Odometer >= 0, Volume > 0, and Total Price >= Rp 1.000)!";

  if (!formData || typeof formData !== "object") {
    return { isValid: false, error: defaultError };
  }

  const date = typeof formData.date === "string" ? formData.date.trim() : "";
  const odometerStr =
    formData.odometer !== null && formData.odometer !== undefined
      ? String(formData.odometer).trim()
      : "";
  const volumeStr =
    formData.volume !== null && formData.volume !== undefined
      ? String(formData.volume).trim()
      : "";
  const priceStr =
    formData.price !== null && formData.price !== undefined
      ? String(formData.price).trim()
      : "";

  const odometer = Number(odometerStr);
  const volume = Number(volumeStr);
  const price = Number(priceStr);

  if (
    !date ||
    !odometerStr ||
    !Number.isFinite(odometer) ||
    odometer < 0 ||
    !volumeStr ||
    !Number.isFinite(volume) ||
    volume <= 0 ||
    !priceStr ||
    !Number.isFinite(price) ||
    price < 1000
  ) {
    return { isValid: false, error: defaultError };
  }

  return {
    isValid: true,
    error: "",
    data: {
      date,
      odometer,
      volume,
      price,
    },
  };
}

/**
 * Kontrak Fungsi: calculateFuelSummary(logs)
 *
 * Yang seharusnya terjadi:
 * - Menerima array riwayat pengisian BBM (logs) dan menghitung:
 *   1. avgEfficiency (km/L): rata-rata efisiensi dari log dengan efficiency > 0 (dibulatkan 2 desimal).
 *   2. totalMileage (km): total jarak tempuh dari log dengan mileage > 0.
 *   3. costPerKm (Rp/km): total biaya dari log berjarak tempuh dibagi totalMileage (dibulatkan ke bilangan bulat terdekat).
 *   4. totalSpend (Rp): total seluruh biaya BBM yang valid (>= 0).
 *   5. totalLiters (L): total seluruh volume BBM yang valid (>= 0, dibulatkan 2 desimal).
 *   6. validEfficiencyCount: jumlah entri yang memiliki efisiensi valid (> 0).
 *
 * Yang tidak seharusnya terjadi:
 * - Tidak boleh melempar error/crash saat logs kosong, null, undefined, atau bukan array.
 * - Tidak boleh menghasilkan NaN atau Infinity (misalnya pembagian dengan 0 saat totalMileage = 0
 *   atau nilai field tidak valid/negatif); harus mengembalikan nilai default 0.
 */
export function calculateFuelSummary(logs) {
  if (!Array.isArray(logs) || logs.length === 0) {
    return {
      avgEfficiency: 0,
      totalMileage: 0,
      costPerKm: 0,
      totalSpend: 0,
      totalLiters: 0,
      validEfficiencyCount: 0,
    };
  }

  let efficiencySum = 0;
  let validEfficiencyCount = 0;
  let totalMileage = 0;
  let totalPriceWithMileage = 0;
  let totalSpend = 0;
  let totalLiters = 0;

  for (const item of logs) {
    if (!item || typeof item !== "object") continue;

    const efficiency =
      typeof item.efficiency === "number" ? item.efficiency : Number.NaN;
    if (Number.isFinite(efficiency) && efficiency > 0) {
      efficiencySum += efficiency;
      validEfficiencyCount += 1;
    }

    const mileage =
      typeof item.mileage === "number" ? item.mileage : Number(item.mileage);
    const price = Number(item.price);
    const volume = Number(item.volume);

    const validPrice = Number.isFinite(price) && price > 0 ? price : 0;
    const validVolume = Number.isFinite(volume) && volume > 0 ? volume : 0;

    totalSpend += validPrice;
    totalLiters += validVolume;

    if (Number.isFinite(mileage) && mileage > 0) {
      totalMileage += mileage;
      totalPriceWithMileage += validPrice;
    }
  }

  const avgEfficiency =
    validEfficiencyCount > 0
      ? Number((efficiencySum / validEfficiencyCount).toFixed(2))
      : 0;
  const costPerKm =
    totalMileage > 0 ? Math.round(totalPriceWithMileage / totalMileage) : 0;

  return {
    avgEfficiency,
    totalMileage,
    costPerKm,
    totalSpend,
    totalLiters: Number(totalLiters.toFixed(2)),
    validEfficiencyCount,
  };
}
