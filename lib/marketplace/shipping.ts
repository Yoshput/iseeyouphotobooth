export interface CourierRate {
  id: "JNT_EZ" | "JNE_REG" | "JNE_YES";
  courier: "J&T Express" | "JNE Express";
  name: string;
  service: string;
  fee: number;
}

export interface ShippingQuoteResult {
  zoneLabel: string;
  distanceKm: number | null;
  source: "gps" | "region" | "default";
  rates: CourierRate[];
}

// Optik I See You Purwokerto (Pusat Pengiriman)
const ORIGIN_LAT = -7.3929206;
const ORIGIN_LNG = 109.2496106;

function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

export function calculateDistanceKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

function buildRatesForTier(
  tier: "local" | "barlingmascakeb" | "jawa_tengah_barat" | "jawa_timur" | "luar_jawa" | "default"
): CourierRate[] {
  switch (tier) {
    case "local":
      return [
        { id: "JNT_EZ", courier: "J&T Express", name: "J&T Express", service: "Reguler / EZ (1-2 Hari)", fee: 9000 },
        { id: "JNE_REG", courier: "JNE Express", name: "JNE Express", service: "Reguler (1-2 Hari)", fee: 10000 },
        { id: "JNE_YES", courier: "JNE Express", name: "JNE Express", service: "YES - Besok Sampai (1 Hari)", fee: 18000 },
      ];
    case "barlingmascakeb":
      return [
        { id: "JNT_EZ", courier: "J&T Express", name: "J&T Express", service: "Reguler / EZ (1-2 Hari)", fee: 12000 },
        { id: "JNE_REG", courier: "JNE Express", name: "JNE Express", service: "Reguler (1-2 Hari)", fee: 13000 },
        { id: "JNE_YES", courier: "JNE Express", name: "JNE Express", service: "YES - Besok Sampai (1 Hari)", fee: 22000 },
      ];
    case "jawa_tengah_barat":
      return [
        { id: "JNT_EZ", courier: "J&T Express", name: "J&T Express", service: "Reguler / EZ (2-3 Hari)", fee: 16000 },
        { id: "JNE_REG", courier: "JNE Express", name: "JNE Express", service: "Reguler (2-3 Hari)", fee: 18000 },
        { id: "JNE_YES", courier: "JNE Express", name: "JNE Express", service: "YES - Besok Sampai (1 Hari)", fee: 28000 },
      ];
    case "jawa_timur":
      return [
        { id: "JNT_EZ", courier: "J&T Express", name: "J&T Express", service: "Reguler / EZ (2-4 Hari)", fee: 22000 },
        { id: "JNE_REG", courier: "JNE Express", name: "JNE Express", service: "Reguler (2-4 Hari)", fee: 24000 },
        { id: "JNE_YES", courier: "JNE Express", name: "JNE Express", service: "YES - Besok Sampai (1-2 Hari)", fee: 36000 },
      ];
    case "luar_jawa":
      return [
        { id: "JNT_EZ", courier: "J&T Express", name: "J&T Express", service: "Reguler / EZ (3-6 Hari)", fee: 34000 },
        { id: "JNE_REG", courier: "JNE Express", name: "JNE Express", service: "Reguler (3-6 Hari)", fee: 36000 },
        { id: "JNE_YES", courier: "JNE Express", name: "JNE Express", service: "YES - Kilat (1-2 Hari)", fee: 54000 },
      ];
    default:
      return [
        { id: "JNT_EZ", courier: "J&T Express", name: "J&T Express", service: "Reguler / EZ (2-3 Hari)", fee: 14000 },
        { id: "JNE_REG", courier: "JNE Express", name: "JNE Express", service: "Reguler (2-3 Hari)", fee: 15000 },
        { id: "JNE_YES", courier: "JNE Express", name: "JNE Express", service: "YES - Besok Sampai (1 Hari)", fee: 25000 },
      ];
  }
}

export function calculateShippingQuotes(params: {
  latitude?: number;
  longitude?: number;
  province?: string;
  city?: string;
}): ShippingQuoteResult {
  const { latitude, longitude, province = "", city = "" } = params;

  if (typeof latitude === "number" && typeof longitude === "number" && !isNaN(latitude) && !isNaN(longitude)) {
    const dist = calculateDistanceKm(ORIGIN_LAT, ORIGIN_LNG, latitude, longitude);
    if (dist <= 25) {
      return {
        zoneLabel: `Area Purwokerto & Banyumas (${dist} km dari Purwokerto)`,
        distanceKm: dist,
        source: "gps",
        rates: buildRatesForTier("local"),
      };
    }
    if (dist <= 120) {
      return {
        zoneLabel: `Sekitar Barlingmascakeb / Jateng Barat (${dist} km dari Purwokerto)`,
        distanceKm: dist,
        source: "gps",
        rates: buildRatesForTier("barlingmascakeb"),
      };
    }
    if (dist <= 350) {
      return {
        zoneLabel: `Jawa Tengah / DIY / Jabodetabek / Jabar (${dist} km dari Purwokerto)`,
        distanceKm: dist,
        source: "gps",
        rates: buildRatesForTier("jawa_tengah_barat"),
      };
    }
    if (dist <= 700) {
      return {
        zoneLabel: `Jawa Timur & Sekitarnya (${dist} km dari Purwokerto)`,
        distanceKm: dist,
        source: "gps",
        rates: buildRatesForTier("jawa_timur"),
      };
    }
    return {
      zoneLabel: `Luar Pulau Jawa (${dist} km dari Purwokerto)`,
      distanceKm: dist,
      source: "gps",
      rates: buildRatesForTier("luar_jawa"),
    };
  }

  const normCity = city.toLowerCase();
  const normProv = province.toLowerCase();

  if (normCity.includes("banyumas") || normCity.includes("purwokerto")) {
    return {
      zoneLabel: "Purwokerto / Banyumas (Zona Lokal)",
      distanceKm: null,
      source: "region",
      rates: buildRatesForTier("local"),
    };
  }

  if (
    normCity.includes("purbalingga") ||
    normCity.includes("cilacap") ||
    normCity.includes("banjarnegara") ||
    normCity.includes("wonosobo") ||
    normCity.includes("kebumen") ||
    normCity.includes("tegal") ||
    normCity.includes("brebes") ||
    normCity.includes("pemalang") ||
    normCity.includes("purworejo")
  ) {
    return {
      zoneLabel: `${city} (Zona Jateng Barat / Sekitar Purwokerto)`,
      distanceKm: null,
      source: "region",
      rates: buildRatesForTier("barlingmascakeb"),
    };
  }

  if (
    normProv.includes("jawa tengah") ||
    normProv.includes("yogyakarta") ||
    normProv.includes("jawa barat") ||
    normProv.includes("jakarta") ||
    normProv.includes("banten")
  ) {
    return {
      zoneLabel: `${city || province} (Zona Jawa Tengah / Barat / Jabodetabek)`,
      distanceKm: null,
      source: "region",
      rates: buildRatesForTier("jawa_tengah_barat"),
    };
  }

  if (normProv.includes("jawa timur")) {
    return {
      zoneLabel: `${city || province} (Zona Jawa Timur)`,
      distanceKm: null,
      source: "region",
      rates: buildRatesForTier("jawa_timur"),
    };
  }

  if (normProv.trim().length > 0) {
    return {
      zoneLabel: `${city || province} (Zona Luar Jawa)`,
      distanceKm: null,
      source: "region",
      rates: buildRatesForTier("luar_jawa"),
    };
  }

  return {
    zoneLabel: "Estimasi Standar (Pilih alamat atau aktifkan GPS untuk tarif akurat)",
    distanceKm: null,
    source: "default",
    rates: buildRatesForTier("default"),
  };
}
