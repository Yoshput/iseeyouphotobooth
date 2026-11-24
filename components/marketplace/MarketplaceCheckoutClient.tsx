"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ShoppingBag,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  MapPin,
  Truck,
  FileText,
  Upload,
  CreditCard,
  QrCode,
  ShieldCheck,
  Tag,
  Glasses,
  Navigation,
  ExternalLink,
  X,
} from "lucide-react";
import { useMarketplaceCart } from "@/hooks/useMarketplaceCart";
import { LensOption, PrescriptionFile, ManualPrescriptionData } from "@/lib/marketplace/types";
import { INDONESIA_PROVINCES } from "@/lib/marketplace/indonesia-regions";

interface CheckoutClientProps {
  lensOptions: LensOption[];
  csWhatsappNumber: string;
  bcaAccountNumber: string;
  bcaAccountName: string;
  qrisImageUrl: string;
}

const COURIER_OPTIONS = [
  { id: "JNE", name: "JNE Express", service: "Reguler (2-3 Hari Kerja)", fee: 15000 },
  { id: "JNT", name: "J&T Express", service: "EZ Reguler (2-3 Hari Kerja)", fee: 15000 },
  { id: "SICEPAT", name: "SiCepat Ekspres", service: "Reguler (2-3 Hari Kerja)", fee: 15000 },
  { id: "POS", name: "POS Indonesia", service: "Kilat Khusus (2-4 Hari Kerja)", fee: 15000 },
];

export default function MarketplaceCheckoutClient({
  lensOptions,
  csWhatsappNumber,
  bcaAccountNumber,
  bcaAccountName,
  qrisImageUrl,
}: CheckoutClientProps) {
  const router = useRouter();
  const { items, subtotal, clearCart, updateLensOption, updatePrescription } = useMarketplaceCart();

  const [currentStep, setCurrentStep] = useState<number>(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // Customer & Shipping Address State
  const [customer, setCustomer] = useState({
    fullName: "",
    phone: "",
    email: "",
    province: "Jawa Tengah",
    city: "Kab. Banyumas (Purwokerto)",
    district: "",
    subdistrict: "",
    postalCode: "",
    fullAddress: "",
    notes: "",
    latitude: undefined as number | undefined,
    longitude: undefined as number | undefined,
    mapsUrl: "",
  });

  // GPS Coordinates State
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsSuccess, setGpsSuccess] = useState(false);
  const [gpsError, setGpsError] = useState("");

  // Courier & Payment Selection
  const [selectedCourier, setSelectedCourier] = useState(COURIER_OPTIONS[0]);
  const [paymentMethod, setPaymentMethod] = useState<"QRIS" | "BCA_TRANSFER">("QRIS");

  // Optional Voucher Code
  const [voucherCode, setVoucherCode] = useState("");
  const [appliedVoucher, setAppliedVoucher] = useState<{
    code: string;
    discountAmount: number;
    description: string;
  } | null>(null);
  const [voucherError, setVoucherError] = useState("");

  // Per-Item Prescription Configuration (Local State)
  const [itemRxConfig, setItemRxConfig] = useState<
    Record<
      string,
      {
        lensOptionId?: string;
        prescriptionType: "none" | "manual" | "upload";
        manualPrescription: ManualPrescriptionData;
        prescriptionFile?: PrescriptionFile;
        isUploadingFile?: boolean;
        fileError?: string;
      }
    >
  >({});

  // Sync initial cart items into prescription state
  useEffect(() => {
    const initialConfig: typeof itemRxConfig = {};
    for (const item of items) {
      initialConfig[item.variantId] = {
        lensOptionId: item.lensOptionId,
        prescriptionType: item.prescriptionType || "none",
        manualPrescription: item.manualPrescription || {
          odSph: "",
          odCyl: "",
          odAxis: "",
          osSph: "",
          osCyl: "",
          osAxis: "",
          pd: "",
          notes: "",
        },
        prescriptionFile: item.prescriptionFile,
      };
    }
    setItemRxConfig(initialConfig);
  }, [items]);

  // Derived Cities for selected province
  const currentProvinceData = INDONESIA_PROVINCES.find((p) => p.name === customer.province);
  const availableCities = currentProvinceData ? currentProvinceData.cities : [];

  // GPS Auto-Lokasi Presisi Handlers
  const handleRequestGpsLocation = () => {
    if (!navigator.geolocation) {
      setGpsError("Perangkat Anda tidak mendukung fitur lokasi GPS.");
      return;
    }

    setGpsLoading(true);
    setGpsError("");

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = parseFloat(pos.coords.latitude.toFixed(6));
        const lng = parseFloat(pos.coords.longitude.toFixed(6));
        const mapUrl = `https://maps.google.com/?q=${lat},${lng}`;

        setCustomer((prev) => ({
          ...prev,
          latitude: lat,
          longitude: lng,
          mapsUrl: mapUrl,
        }));

        setGpsLoading(false);
        setGpsSuccess(true);
      },
      (err) => {
        setGpsLoading(false);
        let msg = "Gagal mengambil lokasi.";
        if (err.code === err.PERMISSION_DENIED) {
          msg = "Izin lokasi ditolak di browser. Anda tetap bisa mengisi alamat secara manual.";
        } else if (err.code === err.POSITION_UNAVAILABLE) {
          msg = "Informasi lokasi GPS tidak tersedia saat ini.";
        } else if (err.code === err.TIMEOUT) {
          msg = "Waktu pencarian lokasi habis. Silakan coba lagi.";
        }
        setGpsError(msg);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );
  };

  // Voucher validation
  const handleApplyVoucher = () => {
    setVoucherError("");
    const clean = voucherCode.trim().toUpperCase();

    if (!clean) {
      setAppliedVoucher(null);
      return;
    }

    if (clean === "DISKON10") {
      const disc = Math.min(50000, Math.round(subtotal * 0.1));
      setAppliedVoucher({
        code: "DISKON10",
        discountAmount: disc,
        description: `Diskon 10% (Hemat Rp ${disc.toLocaleString("id-ID")})`,
      });
    } else if (clean === "ISEEYOU2026") {
      setAppliedVoucher({
        code: "ISEEYOU2026",
        discountAmount: 25000,
        description: "Potongan Langsung Spesial Rp 25.000",
      });
    } else if (clean === "GRATISONGKIR") {
      setAppliedVoucher({
        code: "GRATISONGKIR",
        discountAmount: selectedCourier.fee,
        description: "Bebas Biaya Ongkos Kirim",
      });
    } else {
      setAppliedVoucher(null);
      setVoucherError("Kode voucher tidak valid atau telah berakhir.");
    }
  };

  // Prescription File Upload Handler
  const handleUploadPrescriptionFile = async (variantId: string, file: File) => {
    if (!file.type.startsWith("image/") && file.type !== "application/pdf") {
      setItemRxConfig((prev) => ({
        ...prev,
        [variantId]: {
          ...prev[variantId],
          fileError: "File harus berupa foto (JPG, PNG, WebP) atau PDF.",
        },
      }));
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setItemRxConfig((prev) => ({
        ...prev,
        [variantId]: {
          ...prev[variantId],
          fileError: "Ukuran file resep maksimal 10MB.",
        },
      }));
      return;
    }

    setItemRxConfig((prev) => ({
      ...prev,
      [variantId]: {
        ...prev[variantId],
        isUploadingFile: true,
        fileError: "",
      },
    }));

    try {
      const form = new FormData();
      form.append("file", file);

      const res = await fetch("/api/marketplace/upload-prescription", {
        method: "POST",
        body: form,
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Gagal mengunggah file resep dokter.");
      }

      setItemRxConfig((prev) => ({
        ...prev,
        [variantId]: {
          ...prev[variantId],
          isUploadingFile: false,
          prescriptionFile: data.file,
          prescriptionType: "upload",
        },
      }));

      // Sync with global cart
      updatePrescription(variantId, "upload", undefined, data.file);
    } catch (err: any) {
      setItemRxConfig((prev) => ({
        ...prev,
        [variantId]: {
          ...prev[variantId],
          isUploadingFile: false,
          fileError: err.message || "Gagal mengunggah file.",
        },
      }));
    }
  };

  // Shipping & Totals
  const FREE_SHIPPING_LIMIT = 500000;
  const rawShipping = subtotal >= FREE_SHIPPING_LIMIT ? 0 : selectedCourier.fee;
  const isFreeVoucher = appliedVoucher?.code === "GRATISONGKIR";
  const finalShipping = isFreeVoucher ? 0 : rawShipping;
  const voucherDiscount = appliedVoucher ? (isFreeVoucher ? 0 : appliedVoucher.discountAmount) : 0;
  const grandTotal = Math.max(0, subtotal + finalShipping - voucherDiscount);

  // Step 1 validation
  const validateStep1 = () => {
    if (!customer.fullName.trim()) return "Nama pemesan wajib diisi.";
    if (!customer.phone.trim()) return "Nomor WhatsApp wajib diisi.";
    if (!customer.province.trim()) return "Provinsi wajib dipilih.";
    if (!customer.city.trim()) return "Kota / Kabupaten wajib dipilih.";
    if (!customer.district.trim()) return "Kecamatan wajib diisi.";
    if (!customer.fullAddress.trim()) return "Alamat lengkap jalan & nomor rumah wajib diisi.";
    return null;
  };

  // Submit Final Order
  const handleFinalSubmit = async () => {
    setErrorMsg("");
    const step1Err = validateStep1();
    if (step1Err) {
      setErrorMsg(step1Err);
      setCurrentStep(1);
      return;
    }

    setIsSubmitting(true);

    try {
      const checkoutItems = items.map((item) => {
        const rx = itemRxConfig[item.variantId];
        return {
          productId: item.productId,
          variantId: item.variantId,
          variantColor: item.variantColor,
          quantity: item.quantity,
          lensOptionId: rx?.lensOptionId || item.lensOptionId,
          prescriptionType: rx?.prescriptionType || item.prescriptionType || "none",
          manualPrescription: rx?.manualPrescription || item.manualPrescription,
          prescriptionFile: rx?.prescriptionFile || item.prescriptionFile,
        };
      });

      const res = await fetch("/api/marketplace/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer,
          items: checkoutItems,
          courierName: selectedCourier.name,
          courierService: selectedCourier.service,
          paymentMethod,
          voucherCode: appliedVoucher?.code,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Gagal memproses pesanan.");
      }

      // Clear cart upon successful order creation
      clearCart();

      // Navigate to payment instruction page
      router.push(data.paymentUrl);
    } catch (err: any) {
      setErrorMsg(err.message || "Terjadi kesalahan saat memproses pesanan.");
      setIsSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-stone-100 text-stone-500">
          <ShoppingBag className="h-8 w-8" />
        </div>
        <h1 className="mt-4 text-2xl font-black text-[#263B32]">
          Keranjang Belanja Masih Kosong
        </h1>
        <p className="mt-2 text-sm text-[#68746D] leading-relaxed">
          Pilih koleksi frame kacamata dan paket lensa favoritmu di katalog sebelum melanjutkan checkout.
        </p>
        <div className="mt-6">
          <Link
            href="/marketplace/katalog"
            className="inline-flex items-center gap-2 rounded-xl bg-[#104735] px-6 py-3 text-sm font-bold text-white shadow-md hover:bg-[#167B48] transition-all"
          >
            <span>Jelajahi Katalog Frame</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8 sm:py-12">
      {/* Header - Editorial Luxury Eyewear Checkout */}
      <div className="mb-8 border-b border-[#E6E3D9] pb-6">
        <div className="flex items-center justify-between">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#104735]/10 border border-[#104735]/20 mb-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#167B48]" />
              <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#104735]">
                Optik I See You • Guest Checkout
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-[#104735]">
              Checkout Pesanan Kacamata
            </h1>
            <p className="text-xs sm:text-sm text-[#68746D] mt-1">
              Guest Checkout Cepat Tanpa Ribet Akun • Verifikasi CS Resmi via WhatsApp
            </p>
          </div>
          <Link
            href="/marketplace"
            className="hidden sm:inline-flex items-center gap-1.5 text-xs font-bold text-[#68746D] hover:text-[#104735] transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Kembali Belanja</span>
          </Link>
        </div>

        {/* Stepper Progress Indicator */}
        <div className="mt-6 grid grid-cols-3 gap-2 sm:gap-4">
          <button
            type="button"
            onClick={() => setCurrentStep(1)}
            className={`flex items-center gap-2 p-3 rounded-2xl border text-left transition-all ${
              currentStep === 1
                ? "border-[#104735] bg-[#F7F4EC] ring-1 ring-[#104735]"
                : "border-[#E6E3D9] bg-white hover:bg-[#F7F4EC]/50"
            }`}
          >
            <div
              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-xl text-xs font-bold ${
                currentStep === 1 ? "bg-[#104735] text-white" : "bg-[#F7F4EC] text-[#68746D]"
              }`}
            >
              1
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-[#263B32] truncate">Alamat &amp; Kontak</p>
              <p className="text-[10px] text-[#68746D] truncate hidden sm:block">Alamat Pengiriman</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              const err = validateStep1();
              if (err) {
                setErrorMsg(err);
              } else {
                setErrorMsg("");
                setCurrentStep(2);
              }
            }}
            className={`flex items-center gap-2 p-3 rounded-2xl border text-left transition-all ${
              currentStep === 2
                ? "border-[#104735] bg-[#F7F4EC] ring-1 ring-[#104735]"
                : "border-[#E6E3D9] bg-white hover:bg-[#F7F4EC]/50"
            }`}
          >
            <div
              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-xl text-xs font-bold ${
                currentStep === 2 ? "bg-[#104735] text-white" : "bg-[#F7F4EC] text-[#68746D]"
              }`}
            >
              2
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-[#263B32] truncate">Lensa &amp; Resep</p>
              <p className="text-[10px] text-[#68746D] truncate hidden sm:block">Upload/Input Resep</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              const err = validateStep1();
              if (err) {
                setErrorMsg(err);
                setCurrentStep(1);
              } else {
                setErrorMsg("");
                setCurrentStep(3);
              }
            }}
            className={`flex items-center gap-2 p-3 rounded-2xl border text-left transition-all ${
              currentStep === 3
                ? "border-[#104735] bg-[#F7F4EC] ring-1 ring-[#104735]"
                : "border-[#E6E3D9] bg-white hover:bg-[#F7F4EC]/50"
            }`}
          >
            <div
              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-xl text-xs font-bold ${
                currentStep === 3 ? "bg-[#104735] text-white" : "bg-[#F7F4EC] text-[#68746D]"
              }`}
            >
              3
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-[#263B32] truncate">Metode Bayar</p>
              <p className="text-[10px] text-[#68746D] truncate hidden sm:block">QRIS &amp; Transfer BCA</p>
            </div>
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="mb-6 flex items-center gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-xs font-semibold text-rose-800 animate-in fade-in duration-150">
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Main Grid: Left Steps Form + Right Order Summary Sticky */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Step Form Content */}
        <div className="lg:col-span-7 space-y-6">
          {/* STEP 1: ALAMAT & KONTAK PENGIRIMAN */}
          {currentStep === 1 && (
            <div className="rounded-3xl border border-[#E6E3D9] bg-white p-6 sm:p-8 shadow-sm space-y-6">
              <div className="border-b border-[#E6E3D9] pb-4">
                <h2 className="text-lg font-bold text-[#104735] flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-[#167B48]" />
                  <span>1. Data Pemesan &amp; Alamat Pengiriman</span>
                </h2>
                <p className="text-xs text-[#68746D] mt-1">
                  Pengiriman ke seluruh Indonesia dari pusat cabang Optik I See You.
                </p>
              </div>

              {/* GPS Auto-Lokasi Presisi Button */}
              <div className="rounded-2xl border border-[#167B48]/30 bg-[#F7F4EC] p-4">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <Navigation className="h-4 w-4 text-[#104735]" />
                      <span className="text-xs font-bold text-[#104735]">
                        Titik Lokasi Presisi (GPS Auto-Location)
                      </span>
                    </div>
                    <p className="text-[11px] text-[#68746D] mt-0.5 leading-snug">
                      Klik tombol untuk memunculkan izin lokasi di HP atau perangkatmu agar kurir dapat mengantar langsung ke titik koordinat yang presisi.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleRequestGpsLocation}
                    disabled={gpsLoading}
                    className="inline-flex items-center gap-2 rounded-full bg-[#104735] hover:bg-[#167B48] text-white px-5 py-2.5 text-xs font-bold shadow-xs transition-all active:scale-95 shrink-0 cursor-pointer"
                  >
                    <Navigation className="h-3.5 w-3.5" />
                    <span>{gpsLoading ? "Mencari Lokasi..." : "Aktifkan GPS Presisi"}</span>
                  </button>
                </div>

                {gpsSuccess && customer.latitude && customer.longitude && (
                  <div className="mt-3 flex items-center justify-between rounded-xl bg-white border border-[#167B48]/40 p-2.5 text-xs text-[#104735]">
                    <span className="flex items-center gap-1.5 font-mono">
                      <CheckCircle2 className="h-4 w-4 text-[#167B48] shrink-0" />
                      <span>Koordinat: {customer.latitude}, {customer.longitude}</span>
                    </span>
                    <a
                      href={customer.mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-[#167B48] hover:underline"
                    >
                      <span>Buka Maps</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                )}

                {gpsError && (
                  <p className="mt-2 text-[11px] text-rose-700 font-medium">
                    {gpsError}
                  </p>
                )}
              </div>

              {/* Customer Info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#263B32] mb-1.5">
                    Nama Pemesan <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Nama Lengkap Penerima"
                    value={customer.fullName}
                    onChange={(e) => setCustomer({ ...customer, fullName: e.target.value })}
                    className="w-full rounded-xl border border-[#E6E3D9] bg-[#FAF8F5] px-3.5 py-2.5 text-sm text-[#263B32] focus:border-[#104735] focus:bg-white focus:outline-none transition-all"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#263B32] mb-1.5">
                    No. WhatsApp Aktif <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="081234567890 (Untuk konfirmasi resi)"
                    value={customer.phone}
                    onChange={(e) => setCustomer({ ...customer, phone: e.target.value })}
                    className="w-full rounded-xl border border-[#E6E3D9] bg-[#FAF8F5] px-3.5 py-2.5 text-sm text-[#263B32] focus:border-[#104735] focus:bg-white focus:outline-none transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#263B32] mb-1.5">
                  Email (Opsional)
                </label>
                <input
                  type="email"
                  placeholder="Untuk salinan bukti transaksi digital"
                  value={customer.email}
                  onChange={(e) => setCustomer({ ...customer, email: e.target.value })}
                  className="w-full rounded-xl border border-[#E6E3D9] bg-[#FAF8F5] px-3.5 py-2.5 text-sm text-[#263B32] focus:border-[#104735] focus:bg-white focus:outline-none transition-all"
                />
              </div>

              {/* Indonesia Regions Cascade */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#263B32] mb-1.5">
                    Provinsi <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={customer.province}
                    onChange={(e) => {
                      const newProv = e.target.value;
                      const provObj = INDONESIA_PROVINCES.find((p) => p.name === newProv);
                      const defaultCity = provObj && provObj.cities.length > 0 ? provObj.cities[0] : "";
                      setCustomer({
                        ...customer,
                        province: newProv,
                        city: defaultCity,
                      });
                    }}
                    className="w-full rounded-xl border border-[#E6E3D9] bg-[#FAF8F5] px-3.5 py-2.5 text-sm text-[#263B32] focus:border-[#104735] focus:bg-white focus:outline-none transition-all"
                  >
                    {INDONESIA_PROVINCES.map((prov) => (
                      <option key={prov.id} value={prov.name}>
                        {prov.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#263B32] mb-1.5">
                    Kota / Kabupaten <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={customer.city}
                    onChange={(e) => setCustomer({ ...customer, city: e.target.value })}
                    className="w-full rounded-xl border border-[#E6E3D9] bg-[#FAF8F5] px-3.5 py-2.5 text-sm text-[#263B32] focus:border-[#104735] focus:bg-white focus:outline-none transition-all"
                  >
                    {availableCities.map((city) => (
                      <option key={city} value={city}>
                        {city}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#263B32] mb-1.5">
                    Kecamatan <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Purwokerto Timur"
                    value={customer.district}
                    onChange={(e) => setCustomer({ ...customer, district: e.target.value })}
                    className="w-full rounded-xl border border-[#E6E3D9] bg-[#FAF8F5] px-3.5 py-2.5 text-sm text-[#263B32] focus:border-[#104735] focus:bg-white focus:outline-none transition-all"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#263B32] mb-1.5">
                    Kelurahan / Desa
                  </label>
                  <input
                    type="text"
                    placeholder="Contoh: Kranji / Sokanegara"
                    value={customer.subdistrict}
                    onChange={(e) => setCustomer({ ...customer, subdistrict: e.target.value })}
                    className="w-full rounded-xl border border-[#E6E3D9] bg-[#FAF8F5] px-3.5 py-2.5 text-sm text-[#263B32] focus:border-[#104735] focus:bg-white focus:outline-none transition-all"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#263B32] mb-1.5">
                    Kode Pos
                  </label>
                  <input
                    type="text"
                    placeholder="53116"
                    value={customer.postalCode}
                    onChange={(e) => setCustomer({ ...customer, postalCode: e.target.value })}
                    className="w-full rounded-xl border border-[#E6E3D9] bg-[#FAF8F5] px-3.5 py-2.5 text-sm text-[#263B32] focus:border-[#104735] focus:bg-white focus:outline-none transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#263B32] mb-1.5">
                  Alamat Lengkap &amp; Nomor Rumah <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows={2}
                  required
                  placeholder="Jl. Nama Jalan No. XX, RT/RW, Patokan depan minimarket..."
                  value={customer.fullAddress}
                  onChange={(e) => setCustomer({ ...customer, fullAddress: e.target.value })}
                  className="w-full rounded-xl border border-[#E6E3D9] bg-[#FAF8F5] px-3.5 py-2.5 text-sm text-[#263B32] focus:border-[#104735] focus:bg-white focus:outline-none transition-all"
                />
              </div>

              {/* Courier Selection */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#263B32] mb-2">
                  Pilihan Jasa Kurir Ekspedisi
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {COURIER_OPTIONS.map((c) => (
                    <label
                      key={c.id}
                      className={`flex items-center justify-between p-3.5 rounded-2xl border cursor-pointer transition-all ${
                        selectedCourier.id === c.id
                          ? "border-[#104735] bg-[#F7F4EC] ring-1 ring-[#104735]"
                          : "border-[#E6E3D9] bg-white hover:bg-[#F7F4EC]/40"
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <input
                          type="radio"
                          name="courier"
                          checked={selectedCourier.id === c.id}
                          onChange={() => setSelectedCourier(c)}
                          className="text-[#104735] focus:ring-[#104735]"
                        />
                        <div>
                          <p className="text-xs font-bold text-[#263B32]">{c.name}</p>
                          <p className="text-[11px] text-[#68746D]">{c.service}</p>
                        </div>
                      </div>
                      <span className="text-xs font-bold text-[#104735]">
                        {subtotal >= FREE_SHIPPING_LIMIT ? "GRATIS" : `Rp ${c.fee.toLocaleString("id-ID")}`}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="pt-4 flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    const err = validateStep1();
                    if (err) {
                      setErrorMsg(err);
                    } else {
                      setErrorMsg("");
                      setCurrentStep(2);
                    }
                  }}
                  className="inline-flex items-center gap-2 rounded-full bg-[#104735] hover:bg-[#167B48] text-white px-7 py-3.5 text-sm font-bold shadow-md transition-all active:scale-95 cursor-pointer"
                >
                  <span>Lanjut: Konfigurasi Lensa &amp; Resep</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: LENSA & RESEP DOKTER */}
          {currentStep === 2 && (
            <div className="rounded-3xl border border-[#E6E3D9] bg-white p-6 sm:p-8 shadow-sm space-y-6">
              <div className="border-b border-[#E6E3D9] pb-4">
                <h2 className="text-lg font-bold text-[#263B32] flex items-center gap-2">
                  <FileText className="h-5 w-5 text-[#104735]" />
                  <span>2. Konfigurasi Paket Lensa &amp; Resep Dokter</span>
                </h2>
                <p className="text-xs text-[#68746D] mt-1">
                  Atur apakah ingin beli frame saja atau pasang lensa resep (minus, silinder, plus) untuk setiap kacamata.
                </p>
              </div>

              {/* Items List */}
              <div className="space-y-6">
                {items.map((item) => {
                  const rx = itemRxConfig[item.variantId] || {
                    prescriptionType: "none",
                    manualPrescription: {
                      odSph: "",
                      odCyl: "",
                      odAxis: "",
                      osSph: "",
                      osCyl: "",
                      osAxis: "",
                      pd: "",
                      notes: "",
                    },
                  };

                  return (
                    <div
                      key={item.variantId}
                      className="rounded-2xl border border-[#E6E3D9] bg-stone-50/50 p-5 space-y-4"
                    >
                      <div className="flex items-center gap-3">
                        <div className="relative h-14 w-14 rounded-xl overflow-hidden bg-white border border-[#E6E3D9] shrink-0">
                          {item.productImage ? (
                            <Image
                              src={item.productImage}
                              alt={item.productName}
                              fill
                              className="object-contain p-1"
                            />
                          ) : (
                            <Glasses className="h-6 w-6 text-stone-400" />
                          )}
                        </div>
                        <div>
                          <h3 className="text-sm font-bold text-[#263B32]">{item.productName}</h3>
                          <p className="text-xs text-stone-500">
                            Warna: <strong className="text-stone-700">{item.variantColor}</strong> • Qty: {item.quantity}x
                          </p>
                        </div>
                      </div>

                      {/* Lens Mode Toggle: Frame Saja vs Pasang Lensa */}
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-2">
                          Pilihan Pemasangan Lensa
                        </label>
                        <div className="grid grid-cols-2 gap-3">
                          <button
                            type="button"
                            onClick={() => {
                              setItemRxConfig((prev) => ({
                                ...prev,
                                [item.variantId]: {
                                  ...prev[item.variantId],
                                  lensOptionId: undefined,
                                  prescriptionType: "none",
                                },
                              }));
                              updateLensOption(item.variantId, undefined, undefined, 0);
                            }}
                            className={`p-3 rounded-xl border text-xs font-bold text-center transition-all ${
                              !rx.lensOptionId
                                ? "border-isy-emerald bg-white text-[#104735] shadow-2xs ring-1 ring-[#104735]"
                                : "border-[#E6E3D9] bg-white/50 text-stone-600 hover:bg-white"
                            }`}
                          >
                            Beli Frame Saja
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              const defaultLens = lensOptions[0];
                              setItemRxConfig((prev) => ({
                                ...prev,
                                [item.variantId]: {
                                  ...prev[item.variantId],
                                  lensOptionId: defaultLens ? defaultLens.id : undefined,
                                  prescriptionType: prev[item.variantId]?.prescriptionType === "none" ? "manual" : prev[item.variantId]?.prescriptionType,
                                },
                              }));
                              if (defaultLens) {
                                updateLensOption(item.variantId, defaultLens.id, defaultLens.name, defaultLens.price);
                              }
                            }}
                            className={`p-3 rounded-xl border text-xs font-bold text-center transition-all ${
                              rx.lensOptionId
                                ? "border-isy-emerald bg-white text-[#104735] shadow-2xs ring-1 ring-[#104735]"
                                : "border-[#E6E3D9] bg-white/50 text-stone-600 hover:bg-white"
                            }`}
                          >
                            + Pasang Lensa Resep
                          </button>
                        </div>
                      </div>

                      {/* If Lens Selected, Choose Lens Option */}
                      {rx.lensOptionId && (
                        <div className="space-y-4 pt-2 border-t border-[#E6E3D9]">
                          <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1.5">
                              Pilih Paket Lensa Resep
                            </label>
                            <select
                              value={rx.lensOptionId}
                              onChange={(e) => {
                                const selected = lensOptions.find((l) => l.id === e.target.value);
                                setItemRxConfig((prev) => ({
                                  ...prev,
                                  [item.variantId]: {
                                    ...prev[item.variantId],
                                    lensOptionId: e.target.value,
                                  },
                                }));
                                if (selected) {
                                  updateLensOption(item.variantId, selected.id, selected.name, selected.price);
                                }
                              }}
                              className="w-full rounded-xl border border-[#E6E3D9] bg-white px-3.5 py-2.5 text-sm text-[#263B32] focus:border-[#104735] focus:outline-none"
                            >
                              {lensOptions.map((lens) => (
                                <option key={lens.id} value={lens.id}>
                                  {lens.name} (+Rp {lens.price.toLocaleString("id-ID")})
                                </option>
                              ))}
                            </select>
                          </div>

                          {/* Choose Prescription Submission Mode */}
                          <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-2">
                              Metode Input Ukuran Resep Kacamata
                            </label>
                            <div className="grid grid-cols-2 gap-3">
                              <button
                                type="button"
                                onClick={() => {
                                  setItemRxConfig((prev) => ({
                                    ...prev,
                                    [item.variantId]: {
                                      ...prev[item.variantId],
                                      prescriptionType: "manual",
                                    },
                                  }));
                                }}
                                className={`p-3 rounded-xl border text-xs font-bold text-center transition-all ${
                                  rx.prescriptionType === "manual"
                                    ? "border-isy-emerald bg-white text-[#104735] ring-1 ring-[#104735]"
                                    : "border-[#E6E3D9] bg-white/50 text-stone-600"
                                }`}
                              >
                                Input Manual (OD / OS)
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  setItemRxConfig((prev) => ({
                                    ...prev,
                                    [item.variantId]: {
                                      ...prev[item.variantId],
                                      prescriptionType: "upload",
                                    },
                                  }));
                                }}
                                className={`p-3 rounded-xl border text-xs font-bold text-center transition-all ${
                                  rx.prescriptionType === "upload"
                                    ? "border-isy-emerald bg-white text-[#104735] ring-1 ring-[#104735]"
                                    : "border-[#E6E3D9] bg-white/50 text-stone-600"
                                }`}
                              >
                                Upload Foto Resep Dokter
                              </button>
                            </div>
                          </div>

                          {/* Manual Input Form */}
                          {rx.prescriptionType === "manual" && (
                            <div className="rounded-xl border border-[#E6E3D9] bg-white p-4 space-y-3">
                              <p className="text-xs font-bold text-stone-700">
                                Masukkan Ukuran Resep (OD = Mata Kanan, OS = Mata Kiri)
                              </p>
                              <div className="grid grid-cols-3 gap-2">
                                <div>
                                  <label className="text-[10px] font-bold text-stone-500 uppercase">OD SPH</label>
                                  <input
                                    type="text"
                                    placeholder="-2.00"
                                    value={rx.manualPrescription.odSph || ""}
                                    onChange={(e) => {
                                      const updated = { ...rx.manualPrescription, odSph: e.target.value };
                                      setItemRxConfig((prev) => ({
                                        ...prev,
                                        [item.variantId]: { ...prev[item.variantId], manualPrescription: updated },
                                      }));
                                      updatePrescription(item.variantId, "manual", updated);
                                    }}
                                    className="w-full rounded-lg border border-[#E6E3D9] p-2 text-xs text-[#263B32]"
                                  />
                                </div>
                                <div>
                                  <label className="text-[10px] font-bold text-stone-500 uppercase">OD CYL</label>
                                  <input
                                    type="text"
                                    placeholder="-0.50"
                                    value={rx.manualPrescription.odCyl || ""}
                                    onChange={(e) => {
                                      const updated = { ...rx.manualPrescription, odCyl: e.target.value };
                                      setItemRxConfig((prev) => ({
                                        ...prev,
                                        [item.variantId]: { ...prev[item.variantId], manualPrescription: updated },
                                      }));
                                      updatePrescription(item.variantId, "manual", updated);
                                    }}
                                    className="w-full rounded-lg border border-[#E6E3D9] p-2 text-xs text-[#263B32]"
                                  />
                                </div>
                                <div>
                                  <label className="text-[10px] font-bold text-stone-500 uppercase">OD AXIS</label>
                                  <input
                                    type="text"
                                    placeholder="180"
                                    value={rx.manualPrescription.odAxis || ""}
                                    onChange={(e) => {
                                      const updated = { ...rx.manualPrescription, odAxis: e.target.value };
                                      setItemRxConfig((prev) => ({
                                        ...prev,
                                        [item.variantId]: { ...prev[item.variantId], manualPrescription: updated },
                                      }));
                                      updatePrescription(item.variantId, "manual", updated);
                                    }}
                                    className="w-full rounded-lg border border-[#E6E3D9] p-2 text-xs text-[#263B32]"
                                  />
                                </div>
                              </div>

                              <div className="grid grid-cols-3 gap-2">
                                <div>
                                  <label className="text-[10px] font-bold text-stone-500 uppercase">OS SPH</label>
                                  <input
                                    type="text"
                                    placeholder="-1.75"
                                    value={rx.manualPrescription.osSph || ""}
                                    onChange={(e) => {
                                      const updated = { ...rx.manualPrescription, osSph: e.target.value };
                                      setItemRxConfig((prev) => ({
                                        ...prev,
                                        [item.variantId]: { ...prev[item.variantId], manualPrescription: updated },
                                      }));
                                      updatePrescription(item.variantId, "manual", updated);
                                    }}
                                    className="w-full rounded-lg border border-[#E6E3D9] p-2 text-xs text-[#263B32]"
                                  />
                                </div>
                                <div>
                                  <label className="text-[10px] font-bold text-stone-500 uppercase">OS CYL</label>
                                  <input
                                    type="text"
                                    placeholder="0"
                                    value={rx.manualPrescription.osCyl || ""}
                                    onChange={(e) => {
                                      const updated = { ...rx.manualPrescription, osCyl: e.target.value };
                                      setItemRxConfig((prev) => ({
                                        ...prev,
                                        [item.variantId]: { ...prev[item.variantId], manualPrescription: updated },
                                      }));
                                      updatePrescription(item.variantId, "manual", updated);
                                    }}
                                    className="w-full rounded-lg border border-[#E6E3D9] p-2 text-xs text-[#263B32]"
                                  />
                                </div>
                                <div>
                                  <label className="text-[10px] font-bold text-stone-500 uppercase">PD (Pupil)</label>
                                  <input
                                    type="text"
                                    placeholder="62"
                                    value={rx.manualPrescription.pd || ""}
                                    onChange={(e) => {
                                      const updated = { ...rx.manualPrescription, pd: e.target.value };
                                      setItemRxConfig((prev) => ({
                                        ...prev,
                                        [item.variantId]: { ...prev[item.variantId], manualPrescription: updated },
                                      }));
                                      updatePrescription(item.variantId, "manual", updated);
                                    }}
                                    className="w-full rounded-lg border border-[#E6E3D9] p-2 text-xs text-[#263B32]"
                                  />
                                </div>
                              </div>
                            </div>
                          )}

                          {/* File Upload Mode */}
                          {rx.prescriptionType === "upload" && (
                            <div className="rounded-xl border border-[#E6E3D9] bg-white p-4 space-y-3">
                              {rx.prescriptionFile ? (
                                <div className="flex items-center justify-between rounded-xl bg-emerald-50 border border-emerald-200 p-3">
                                  <div className="flex items-center gap-2 text-xs font-semibold text-emerald-900">
                                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                                    <span>Resep terunggah: {rx.prescriptionFile.fileName}</span>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setItemRxConfig((prev) => ({
                                        ...prev,
                                        [item.variantId]: {
                                          ...prev[item.variantId],
                                          prescriptionFile: undefined,
                                        },
                                      }));
                                      updatePrescription(item.variantId, "none", undefined, undefined);
                                    }}
                                    className="text-stone-400 hover:text-stone-700"
                                  >
                                    <X className="h-4 w-4" />
                                  </button>
                                </div>
                              ) : (
                                <label className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#E6E3D9] p-5 hover:bg-stone-50 cursor-pointer">
                                  <Upload className="h-6 w-6 text-stone-400 mb-1.5" />
                                  <span className="text-xs font-bold text-[#263B32]">
                                    {rx.isUploadingFile ? "Mengunggah Resep..." : "Pilih Foto Resep Dokter / Refraksionis"}
                                  </span>
                                  <span className="text-[10px] text-stone-500 mt-0.5">
                                    JPG, PNG, atau PDF (Maks. 10MB)
                                  </span>
                                  <input
                                    type="file"
                                    accept="image/*,application/pdf"
                                    disabled={rx.isUploadingFile}
                                    onChange={(e) => {
                                      const file = e.target.files?.[0];
                                      if (file) handleUploadPrescriptionFile(item.variantId, file);
                                    }}
                                    className="hidden"
                                  />
                                </label>
                              )}

                              {rx.fileError && (
                                <p className="text-[11px] text-rose-600 font-semibold">{rx.fileError}</p>
                              )}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="pt-4 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setCurrentStep(1)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#E6E3D9] bg-white px-4 py-2.5 text-xs font-bold text-stone-600 hover:bg-stone-50 transition-all"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>Kembali ke Alamat</span>
                </button>

                <button
                  type="button"
                  onClick={() => setCurrentStep(3)}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#104735] hover:bg-[#167B48] text-white px-6 py-3 text-sm font-bold shadow-md transition-all active:scale-95"
                >
                  <span>Lanjut: Pilihan Pembayaran</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: METODE PEMBAYARAN */}
          {currentStep === 3 && (
            <div className="rounded-3xl border border-[#E6E3D9] bg-white p-6 sm:p-8 shadow-sm space-y-6">
              <div className="border-b border-[#E6E3D9] pb-4">
                <h2 className="text-lg font-bold text-[#263B32] flex items-center gap-2">
                  <CreditCard className="h-5 w-5 text-[#104735]" />
                  <span>3. Metode Pembayaran Resmi</span>
                </h2>
                <p className="text-xs text-[#68746D] mt-1">
                  Pilih cara pembayaran resmi Optik I See You. Pembayaran akan diverifikasi langsung oleh Admin CS.
                </p>
              </div>

              <div className="space-y-3">
                {/* QRIS Option */}
                <label
                  className={`block p-4 rounded-2xl border cursor-pointer transition-all ${
                    paymentMethod === "QRIS"
                      ? "border-isy-emerald bg-[#F7F4EC] ring-1 ring-[#104735]"
                      : "border-[#E6E3D9] bg-white hover:bg-stone-50"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="paymentMethod"
                        checked={paymentMethod === "QRIS"}
                        onChange={() => setPaymentMethod("QRIS")}
                        className="text-[#104735] focus:ring-[#104735]"
                      />
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-[#263B32]">QRIS Statis Resmi</span>
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-purple-100 text-purple-800">
                            Instan &amp; Bebas Biaya
                          </span>
                        </div>
                        <p className="text-xs text-stone-500 mt-0.5">
                          Bisa di-scan dari BCA Mobile, Livin Mandiri, BRImo, BNI, GoPay, OVO, DANA, ShopeePay
                        </p>
                      </div>
                    </div>
                    <QrCode className="h-6 w-6 text-stone-500 shrink-0" />
                  </div>
                </label>

                {/* BCA Transfer Option */}
                <label
                  className={`block p-4 rounded-2xl border cursor-pointer transition-all ${
                    paymentMethod === "BCA_TRANSFER"
                      ? "border-isy-emerald bg-[#F7F4EC] ring-1 ring-[#104735]"
                      : "border-[#E6E3D9] bg-white hover:bg-stone-50"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="paymentMethod"
                        checked={paymentMethod === "BCA_TRANSFER"}
                        onChange={() => setPaymentMethod("BCA_TRANSFER")}
                        className="text-[#104735] focus:ring-[#104735]"
                      />
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-[#263B32]">Transfer Bank BCA</span>
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-blue-100 text-blue-800">
                            Manual CS
                          </span>
                        </div>
                        <p className="text-xs text-stone-500 mt-0.5">
                          BCA Rekening: <strong>{bcaAccountNumber}</strong> a.n. {bcaAccountName}
                        </p>
                      </div>
                    </div>
                    <CreditCard className="h-6 w-6 text-stone-500 shrink-0" />
                  </div>
                </label>
              </div>

              {/* Optional Voucher Box in Step 3 */}
              <div className="rounded-2xl border border-dashed border-[#E6E3D9] bg-stone-50/50 p-4 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-stone-700">
                  <span className="flex items-center gap-1.5">
                    <Tag className="h-4 w-4 text-[#104735]" />
                    <span>Kode Voucher Promo</span>
                  </span>
                  <span className="text-stone-400 font-normal text-[11px]">(Opsional)</span>
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Masukkan voucher (e.g. DISKON10 / ISEEYOU2026)"
                    value={voucherCode}
                    onChange={(e) => {
                      setVoucherCode(e.target.value.toUpperCase());
                      setVoucherError("");
                    }}
                    className="flex-1 rounded-xl border border-[#E6E3D9] bg-white px-3 py-2 text-xs font-mono uppercase text-[#263B32] focus:border-[#104735] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleApplyVoucher}
                    className="rounded-xl bg-stone-900 hover:bg-stone-800 px-4 py-2 text-xs font-bold text-white transition-colors shrink-0"
                  >
                    Gunakan
                  </button>
                </div>
                {appliedVoucher && (
                  <p className="text-xs text-emerald-700 font-semibold">
                    ✓ Voucher {appliedVoucher.code} berhasil dipasang ({appliedVoucher.description})
                  </p>
                )}
                {voucherError && (
                  <p className="text-xs text-rose-600 font-semibold">{voucherError}</p>
                )}
              </div>

              <div className="pt-4 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setCurrentStep(2)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#E6E3D9] bg-white px-5 py-2.5 text-xs font-bold text-[#68746D] hover:text-[#104735] hover:border-[#104735] transition-all cursor-pointer"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>Kembali ke Lensa</span>
                </button>

                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={handleFinalSubmit}
                  className="inline-flex items-center gap-2 rounded-full bg-[#104735] hover:bg-[#167B48] text-white px-8 py-3.5 text-sm font-bold shadow-md hover:shadow-lg transition-all active:scale-95 disabled:opacity-60 cursor-pointer"
                >
                  {isSubmitting ? (
                    <span>Sedang Membuat Pesanan...</span>
                  ) : (
                    <>
                      <span>Buat Pesanan &amp; Bayar</span>
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right: Order Summary Sticky Card */}
        <div className="lg:col-span-5 sticky top-24">
          <div className="rounded-3xl border border-[#E6E3D9] bg-white p-6 shadow-sm space-y-4">
            <h2 className="text-base font-bold text-[#104735] pb-3 border-b border-[#E6E3D9]">
              Ringkasan Pesanan ({items.length} item)
            </h2>

            {/* Item Mini List */}
            <div className="space-y-3 max-h-60 overflow-y-auto pr-1 admin-scrollbar">
              {items.map((item) => {
                const rx = itemRxConfig[item.variantId];
                const lensOption = rx?.lensOptionId ? lensOptions.find((l) => l.id === rx.lensOptionId) : null;
                const itemTotal = (item.price + (lensOption?.price || 0)) * item.quantity;

                return (
                  <div key={item.variantId} className="flex items-center justify-between text-xs">
                    <div className="min-w-0 pr-2">
                      <p className="font-bold text-[#263B32] truncate">{item.productName}</p>
                      <p className="text-[11px] text-stone-500">
                        {item.variantColor} • {item.quantity}x
                      </p>
                      {lensOption && (
                        <p className="text-[10px] text-[#104735] font-semibold">
                          + {lensOption.name}
                        </p>
                      )}
                    </div>
                    <span className="font-bold text-[#263B32] shrink-0">
                      Rp {itemTotal.toLocaleString("id-ID")}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="border-t border-[#E6E3D9] pt-3 space-y-2 text-xs">
              <div className="flex items-center justify-between text-stone-600">
                <span>Subtotal Produk</span>
                <span className="font-semibold text-[#263B32]">Rp {subtotal.toLocaleString("id-ID")}</span>
              </div>

              <div className="flex items-center justify-between text-stone-600">
                <span>Ongkos Kirim ({selectedCourier.name})</span>
                <span className="font-semibold text-emerald-700">
                  {finalShipping === 0 ? "GRATIS" : `Rp ${finalShipping.toLocaleString("id-ID")}`}
                </span>
              </div>

              {voucherDiscount > 0 && (
                <div className="flex items-center justify-between text-emerald-700 font-semibold">
                  <span>Potongan Voucher ({appliedVoucher?.code})</span>
                  <span>-Rp {voucherDiscount.toLocaleString("id-ID")}</span>
                </div>
              )}

              <div className="flex items-baseline justify-between border-t border-[#E6E3D9] pt-3">
                <span className="text-sm font-bold text-[#263B32]">Total Tagihan</span>
                <span className="text-xl font-black text-[#104735]">
                  Rp {grandTotal.toLocaleString("id-ID")}
                </span>
              </div>
            </div>

            <div className="rounded-2xl bg-stone-50 border border-[#E6E3D9] p-3 text-[11px] text-stone-500 space-y-1">
              <p className="flex items-center gap-1.5 font-semibold text-stone-700">
                <ShieldCheck className="h-4 w-4 text-[#104735]" />
                <span>Jaminan Transaksi Resmi</span>
              </p>
              <p>
                Setelah klik pesanan, Anda akan diarahkan ke halaman invoice &amp; pembayaran dengan QRIS / BCA resmi. Tim CS kami siap memandu via WhatsApp.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
