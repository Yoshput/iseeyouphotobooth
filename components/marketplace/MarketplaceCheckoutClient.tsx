"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ShoppingBag,
  ArrowRight,
  ArrowLeft,
  Check,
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
  Pencil,
  Plus,
  FileSearch,
} from "lucide-react";
import { useMarketplaceCart } from "@/hooks/useMarketplaceCart";
import { LensOption, PrescriptionFile, ManualPrescriptionData } from "@/lib/marketplace/types";
import { calculateShippingQuotes, CourierRate } from "@/lib/marketplace/shipping";
import { INDONESIA_PROVINCES } from "@/lib/marketplace/indonesia-regions";
import AddressModal, { SavedAddress } from "@/components/marketplace/AddressModal";
import OrderDetailModal from "@/components/marketplace/OrderDetailModal";

interface CheckoutClientProps {
  lensOptions: LensOption[];
  csWhatsappNumber: string;
  bcaAccountNumber: string;
  bcaAccountName: string;
  qrisImageUrl: string;
}

const SAVED_ADDRESSES_KEY = "isy_saved_addresses_v1";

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

  // Saved Addresses State
  const [savedAddresses, setSavedAddresses] = useState<SavedAddress[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string>("");
  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState<SavedAddress | null>(null);

  // Order Detail Modal State
  const [isOrderDetailModalOpen, setIsOrderDetailModalOpen] = useState(false);

  // Active Customer & Shipping Address State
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
  const [selectedCourierId, setSelectedCourierId] = useState<CourierRate["id"]>("JNT_EZ");
  const [paymentMethod, setPaymentMethod] = useState<"QRIS" | "BCA_TRANSFER">("QRIS");

  // Optional Voucher Code
  const [voucherCode, setVoucherCode] = useState("");
  const [appliedVoucher, setAppliedVoucher] = useState<{
    code: string;
    discountAmount: number;
    description: string;
  } | null>(null);
  const [voucherError, setVoucherError] = useState("");

  // Prescription Validation & Shake State
  const [shakingItemId, setShakingItemId] = useState<string | null>(null);
  const [missingFieldsByItem, setMissingFieldsByItem] = useState<Record<string, string[]>>({});
  const [isAddressShaking, setIsAddressShaking] = useState<boolean>(false);

  // Per-Item Prescription Configuration (Local State - prevents auto-scroll while typing)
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

  // Helper to apply SavedAddress into customer state
  const applyAddressToCustomer = (addr: SavedAddress) => {
    setCustomer((prev) => ({
      ...prev,
      fullName: addr.recipientName,
      phone: addr.phone,
      province: addr.province,
      city: addr.city,
      district: addr.district,
      subdistrict: addr.village || "",
      postalCode: addr.postalCode || "",
      fullAddress: addr.fullAddress,
    }));
  };

  // Load Saved Addresses from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(SAVED_ADDRESSES_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as SavedAddress[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setSavedAddresses(parsed);
          const defaultAddr = parsed.find((a) => a.isDefault) || parsed[0];
          setSelectedAddressId(defaultAddr.id);
          applyAddressToCustomer(defaultAddr);
        }
      }
    } catch (e) {
      console.warn("Gagal membaca alamat tersimpan:", e);
    }
  }, []);

  // Sync initial cart items into prescription state ONCE on mount or when items length changes
  const prevItemIdsRef = useRef<string>("");
  useEffect(() => {
    const itemIds = items.map((i) => i.variantId).join(",");
    if (prevItemIdsRef.current === itemIds) return;
    prevItemIdsRef.current = itemIds;

    setItemRxConfig((prev) => {
      const updated = { ...prev };
      for (const item of items) {
        if (!updated[item.variantId]) {
          updated[item.variantId] = {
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
      }
      return updated;
    });
  }, [items]);

  // Handle Save Address from Modal
  const handleSaveAddress = (address: SavedAddress) => {
    let updatedList: SavedAddress[];
    const exists = savedAddresses.some((a) => a.id === address.id);
    if (exists) {
      updatedList = savedAddresses.map((a) =>
        a.id === address.id ? address : address.isDefault ? { ...a, isDefault: false } : a
      );
    } else {
      if (address.isDefault || savedAddresses.length === 0) {
        updatedList = [...savedAddresses.map((a) => ({ ...a, isDefault: false })), address];
      } else {
        updatedList = [...savedAddresses, address];
      }
    }

    setSavedAddresses(updatedList);
    setSelectedAddressId(address.id);
    applyAddressToCustomer(address);

    try {
      localStorage.setItem(SAVED_ADDRESSES_KEY, JSON.stringify(updatedList));
    } catch (err) {
      console.warn("Gagal menyimpan alamat:", err);
    }
  };

  // Select an address card
  const handleSelectAddress = (addr: SavedAddress) => {
    setSelectedAddressId(addr.id);
    applyAddressToCustomer(addr);
    setErrorMsg("");
  };

  // GPS Auto-Lokasi Presisi Handlers (with low-accuracy fallback for desktop/indoor browsers)
  const handleRequestGpsLocation = () => {
    if (!navigator.geolocation) {
      setGpsError("Perangkat Anda tidak mendukung fitur lokasi GPS.");
      return;
    }
    setGpsLoading(true);
    setGpsError("");
    setGpsSuccess(false);

    const onGpsSuccess = (pos: GeolocationPosition) => {
      const lat = Number(pos.coords.latitude.toFixed(6));
      const lng = Number(pos.coords.longitude.toFixed(6));
      setCustomer((prev) => ({
        ...prev,
        latitude: lat,
        longitude: lng,
        mapsUrl: `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`,
      }));
      setGpsLoading(false);
      setGpsSuccess(true);
    };

    const onGpsFail = (err: GeolocationPositionError) => {
      setGpsLoading(false);
      let msg = "Gagal mengambil koordinat lokasi.";
      if (err.code === 1) msg = "Izin lokasi ditolak di browser/HP.";
      else if (err.code === 2) msg = "Posisi GPS tidak dapat dideteksi.";
      else if (err.code === 3) msg = "Waktu deteksi lokasi habis (timeout).";
      setGpsError(msg);
    };

    navigator.geolocation.getCurrentPosition(
      onGpsSuccess,
      (err) => {
        if (err.code === 2 || err.code === 3) {
          navigator.geolocation.getCurrentPosition(onGpsSuccess, onGpsFail, {
            enableHighAccuracy: false,
            timeout: 10000,
            maximumAge: 60000,
          });
        } else {
          onGpsFail(err);
        }
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 0 }
    );
  };

  // Handle Manual Rx input change locally without triggering parent re-render or window scroll
  const handleManualRxChange = (
    variantId: string,
    field: keyof ManualPrescriptionData,
    value: string
  ) => {
    setItemRxConfig((prev) => {
      const current = prev[variantId] || {
        prescriptionType: "manual",
        manualPrescription: { odSph: "", odCyl: "", odAxis: "", osSph: "", osCyl: "", osAxis: "", pd: "", notes: "" },
      };
      return {
        ...prev,
        [variantId]: {
          ...current,
          manualPrescription: {
            ...current.manualPrescription,
            [field]: value,
          },
        },
      };
    });

    if (shakingItemId === variantId) {
      setShakingItemId(null);
    }
  };

  // Prescription File Upload Handler
  const handleUploadPrescriptionFile = async (variantId: string, file: File) => {
    if (file.size > 10 * 1024 * 1024) {
      setItemRxConfig((prev) => ({
        ...prev,
        [variantId]: {
          ...prev[variantId],
          fileError: "Ukuran file maksimal 10MB.",
        },
      }));
      return;
    }

    setItemRxConfig((prev) => ({
      ...prev,
      [variantId]: {
        ...prev[variantId],
        isUploadingFile: true,
        fileError: undefined,
      },
    }));

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/marketplace/upload-prescription", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Gagal mengunggah foto resep.");
      }

      setItemRxConfig((prev) => ({
        ...prev,
        [variantId]: {
          ...prev[variantId],
          isUploadingFile: false,
          prescriptionFile: data.file,
        },
      }));

      // Persist in cart context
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

  // Voucher verification
  const handleApplyVoucher = async () => {
    if (!voucherCode.trim()) return;
    setVoucherError("");
    try {
      const res = await fetch(`/api/marketplace/vouchers/validate?code=${encodeURIComponent(voucherCode)}&subtotal=${subtotal}`);
      const data = await res.json();
      if (!res.ok || !data.valid) {
        setVoucherError(data.error || "Kode voucher tidak valid.");
        setAppliedVoucher(null);
      } else {
        setAppliedVoucher(data.voucher);
        setVoucherError("");
      }
    } catch {
      setVoucherError("Gagal memeriksa voucher.");
    }
  };

  // Dynamic Shipping & Order Calculation (from Purwokerto)
  const shippingQuote = calculateShippingQuotes({
    latitude: customer.latitude,
    longitude: customer.longitude,
    province: customer.province,
    city: customer.city,
  });
  const selectedCourier =
    shippingQuote.rates.find((r) => r.id === selectedCourierId) ||
    shippingQuote.rates[0];

  const FREE_SHIPPING_LIMIT = 500000;
  const rawShipping = subtotal >= FREE_SHIPPING_LIMIT ? 0 : selectedCourier.fee;
  const isFreeVoucher = appliedVoucher?.code === "GRATISONGKIR";
  const finalShipping = isFreeVoucher ? 0 : rawShipping;
  const voucherDiscount = appliedVoucher ? (isFreeVoucher ? 0 : appliedVoucher.discountAmount) : 0;
  
  // Calculate total original prices for savings calculation
  const totalOriginalPrice = items.reduce((acc, item) => {
    const orig = (item.originalPrice || item.price) + (item.lensPrice || 0);
    return acc + orig * item.quantity;
  }, 0);
  const productDiscount = Math.max(0, totalOriginalPrice - subtotal);
  const totalHemat = productDiscount + voucherDiscount + (rawShipping > 0 && finalShipping === 0 ? rawShipping : 0);
  const grandTotal = Math.max(0, subtotal + finalShipping - voucherDiscount);

  // Step 1 validation
  const validateStep1 = () => {
    if (savedAddresses.length === 0) {
      return "Silakan tambahkan alamat pengiriman terlebih dahulu.";
    }
    if (!customer.fullName.trim()) return "Nama penerima wajib diisi.";
    if (!customer.phone.trim()) return "Nomor telepon WhatsApp wajib diisi.";
    if (!customer.province.trim()) return "Provinsi wajib dipilih.";
    if (!customer.city.trim()) return "Kota / Kabupaten wajib dipilih.";
    if (!customer.district.trim()) return "Kecamatan wajib dipilih.";
    if (!customer.fullAddress.trim()) return "Alamat lengkap jalan & nomor rumah wajib diisi.";
    return null;
  };

  // Trigger shake animation and smooth scroll to address container if empty or incomplete
  const triggerAddressValidation = (err: string) => {
    setErrorMsg(err);
    setIsAddressShaking(true);

    setTimeout(() => {
      const el = document.getElementById("shipping-address-section");
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }, 50);

    // If no address saved yet, automatically open the AddressModal after shake so customer can add it immediately
    if (savedAddresses.length === 0) {
      setTimeout(() => {
        setEditingAddress(null);
        setIsAddressModalOpen(true);
      }, 400);
    }

    setTimeout(() => {
      setIsAddressShaking(false);
    }, 850);
  };

  // Trigger shake animation and smooth scroll to incomplete prescription item
  const triggerShakeAndScroll = (variantId: string, missing: string[]) => {
    setShakingItemId(variantId);
    setMissingFieldsByItem({ [variantId]: missing });

    setTimeout(() => {
      const el = document.getElementById(`rx-card-${variantId}`);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }, 50);

    setTimeout(() => {
      setShakingItemId(null);
    }, 800);
  };

  // Step 2 -> Step 3 Transition with mandatory validation & interactive shake
  const handleProceedToPayment = () => {
    setErrorMsg("");
    setMissingFieldsByItem({});

    for (const item of items) {
      const rx = itemRxConfig[item.variantId];
      if (rx?.lensOptionId) {
        if (rx.prescriptionType !== "manual" && rx.prescriptionType !== "upload") {
          setErrorMsg(`Pilih metode input ukuran resep untuk kacamata "${item.productName}".`);
          triggerShakeAndScroll(item.variantId, ["type"]);
          return;
        }

        if (rx.prescriptionType === "manual") {
          const manual = rx.manualPrescription || {};
          const missing: string[] = [];
          if (!manual.odSph?.trim()) missing.push("odSph");
          if (!manual.osSph?.trim()) missing.push("osSph");
          if (!manual.pd?.trim()) missing.push("pd");

          if (manual.odCyl?.trim() && !manual.odAxis?.trim()) missing.push("odAxis");
          if (manual.osCyl?.trim() && !manual.osAxis?.trim()) missing.push("osAxis");

          if (missing.length > 0) {
            setErrorMsg(
              `Mohon lengkapi resep kacamata "${item.productName}": ${missing
                .map((m) => m.toUpperCase())
                .join(", ")} wajib diisi.`
            );
            triggerShakeAndScroll(item.variantId, missing);
            return;
          }
        }

        if (rx.prescriptionType === "upload") {
          if (!rx.prescriptionFile) {
            setErrorMsg(`Harap upload foto resep dokter untuk kacamata "${item.productName}".`);
            triggerShakeAndScroll(item.variantId, ["file"]);
            return;
          }
        }
      }
    }

    // Persist all prescription configs to cart store
    for (const item of items) {
      const rx = itemRxConfig[item.variantId];
      if (rx) {
        updatePrescription(
          item.variantId,
          rx.prescriptionType,
          rx.manualPrescription,
          rx.prescriptionFile
        );
      }
    }

    setCurrentStep(3);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Submit Final Order (Only callable on Step 3 after full validation)
  const handleFinalSubmit = async () => {
    setErrorMsg("");

    // Ensure Step 1 is valid
    const step1Err = validateStep1();
    if (step1Err) {
      setCurrentStep(1);
      triggerAddressValidation(step1Err);
      return;
    }

    // Ensure Step 2 has been completed if user tries to jump
    if (currentStep === 1) {
      setCurrentStep(2);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    if (currentStep === 2) {
      handleProceedToPayment();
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
            href="/marketplace"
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
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-[#104735]">
              Checkout Pesanan Kacamata
            </h1>
            <p className="text-xs sm:text-sm text-[#68746D] mt-1">
              Guest Checkout Cepat Tanpa Ribet Akun • Verifikasi CS Resmi via WhatsApp
            </p>
          </div>
          <Link
            href="/marketplace"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#104735]/30 bg-white hover:bg-[#104735] hover:text-white px-4 py-2 text-xs font-bold text-[#104735] shadow-2xs transition-colors"
          >
            <span>Lanjut Belanja</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* Simple Circular Steps Indicator */}
        <div className="mt-6 flex items-center justify-between max-w-md mx-auto px-2">
          {[
            { step: 1, label: "Alamat" },
            { step: 2, label: "Lensa" },
            { step: 3, label: "Pembayaran" },
            { step: 4, label: "Selesai" },
          ].map((item) => {
            const isDone = currentStep > item.step;
            const isCurrent = currentStep === item.step;
            const isClickable = item.step <= 3;

            return (
              <button
                key={item.step}
                type="button"
                disabled={!isClickable}
                onClick={() => {
                  if (item.step === 1) setCurrentStep(1);
                  else if (item.step === 2) {
                    const err = validateStep1();
                    if (!err) {
                      setErrorMsg("");
                      setCurrentStep(2);
                    } else {
                      triggerAddressValidation(err);
                    }
                  } else if (item.step === 3) {
                    handleProceedToPayment();
                  }
                }}
                className={`flex flex-col items-center gap-1.5 ${
                  isClickable ? "cursor-pointer" : "cursor-default"
                }`}
              >
                <div
                  className={`flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold transition-all ${
                    isDone
                      ? "bg-[#104735] text-white"
                      : isCurrent
                      ? "border-2 border-[#104735] bg-white text-[#104735] shadow-2xs"
                      : "border border-stone-300 bg-white text-stone-400"
                  }`}
                >
                  {isDone ? <Check className="h-4 w-4" /> : item.step}
                </div>
                <span
                  className={`text-[11px] font-semibold ${
                    isDone || isCurrent ? "text-[#104735]" : "text-stone-400"
                  }`}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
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
          {/* STEP 1: ALAMAT PENGIRIMAN & EKSPEDISI (HEYKAMA STYLE) */}
          {currentStep === 1 && (
            <div className="rounded-3xl border border-[#E6E3D9] bg-white p-6 sm:p-8 shadow-sm space-y-6">
              <div className="border-b border-[#E6E3D9] pb-4 flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-[#104735] flex items-center gap-2">
                    <MapPin className="h-5 w-5 text-[#167B48]" />
                    <span>Alamat Pengiriman</span>
                  </h2>
                  <p className="text-xs text-[#68746D] mt-1">
                    Pilih alamat tersimpan atau tambahkan alamat baru untuk pengiriman.
                  </p>
                </div>
              </div>

              {/* Address Cards List matching Screenshot 2 */}
              <div id="shipping-address-section" className="transition-all">
                {savedAddresses.length === 0 ? (
                  /* Empty State with interactive Shake & Alert */
                  <div
                    className={`rounded-2xl border-2 border-dashed p-8 text-center transition-all duration-300 ${
                      isAddressShaking
                        ? "animate-shake border-rose-500 bg-rose-50/70 ring-4 ring-rose-200"
                        : "border-[#E6E3D9] bg-[#FAF8F5]"
                    }`}
                  >
                    <MapPin className={`h-8 w-8 mx-auto mb-2 transition-colors ${isAddressShaking ? "text-rose-600 animate-bounce" : "text-[#104735]/40"}`} />
                    <p className="text-sm font-bold text-[#263B32]">
                      Belum ada alamat pengiriman tersimpan
                    </p>
                    <p className="text-xs text-[#68746D] mt-1 mb-3">
                      Tambahkan alamat pengiriman dengan kelurahan dan kecamatan lengkap agar kurir dapat mengantar pesananmu.
                    </p>
                    {isAddressShaking && (
                      <div className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-rose-100 px-3.5 py-1 text-xs font-bold text-rose-800 animate-pulse">
                        <AlertCircle className="h-3.5 w-3.5 text-rose-600" />
                        <span>Wajib menambahkan alamat sebelum melanjutkan!</span>
                      </div>
                    )}
                    <div>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingAddress(null);
                          setIsAddressModalOpen(true);
                        }}
                        className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold shadow-sm transition-all cursor-pointer ${
                          isAddressShaking
                            ? "bg-rose-600 hover:bg-rose-700 text-white scale-105"
                            : "bg-black hover:bg-stone-800 text-white"
                        }`}
                      >
                        <Plus className="h-4 w-4" />
                        <span>+ Tambah Alamat Baru</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  /* Saved Address Cards */
                  <div className={`space-y-3 transition-all ${isAddressShaking ? "animate-shake" : ""}`}>
                  {savedAddresses.map((addr) => {
                    const isSelected = selectedAddressId === addr.id;
                    return (
                      <div
                        key={addr.id}
                        onClick={() => handleSelectAddress(addr)}
                        className={`relative rounded-2xl p-4 sm:p-5 border transition-all cursor-pointer ${
                          isSelected
                            ? "border-2 border-black bg-white shadow-xs"
                            : "border border-[#E6E3D9] bg-white hover:border-stone-400"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="text-xs sm:text-sm font-bold text-[#263B32]">
                              {addr.label}
                            </span>
                            {addr.isDefault && (
                              <span className="rounded-full bg-black px-2 py-0.5 text-[10px] font-bold text-white">
                                Utama
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-3">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setEditingAddress(addr);
                                setIsAddressModalOpen(true);
                              }}
                              className="p-1 text-stone-400 hover:text-stone-700 transition-colors"
                              title="Edit Alamat"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <div
                              className={`h-4.5 w-4.5 rounded-full border flex items-center justify-center transition-all ${
                                isSelected ? "border-black bg-black text-white" : "border-stone-300"
                              }`}
                            >
                              {isSelected && <div className="h-2 w-2 rounded-full bg-white" />}
                            </div>
                          </div>
                        </div>

                        <p className="text-xs font-semibold text-[#263B32] mt-1.5">
                          {addr.recipientName} · {addr.phone}
                        </p>
                        <p className="text-xs text-[#68746D] mt-1 leading-relaxed">
                          {addr.fullAddress}, {addr.village ? `Kel. ${addr.village}, ` : ""}Kec. {addr.district}, {addr.city}, {addr.province} {addr.postalCode}
                        </p>
                        <p className="text-[11px] font-semibold text-[#8C9590] mt-1 uppercase tracking-tight">
                          {addr.village || addr.district}, {addr.district}, {addr.city}, {addr.province}
                        </p>
                      </div>
                    );
                  })}

                  <button
                    type="button"
                    onClick={() => {
                      setEditingAddress(null);
                      setIsAddressModalOpen(true);
                    }}
                    className="w-full flex items-center justify-center gap-2 rounded-2xl border border-[#E6E3D9] bg-white hover:bg-[#F7F4EC] p-3 text-xs font-bold text-[#263B32] transition-all cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                    <span>+ Tambah Alamat Baru</span>
                  </button>
                </div>
              )}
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
                      Klik tombol untuk melampirkan titik koordinat GPS agar kurir mengantar langsung ke depan pintu rumah.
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
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white border border-[#167B48]/40 p-2.5 text-xs text-[#104735]">
                    <span className="flex items-center gap-1.5 font-mono">
                      <CheckCircle2 className="h-4 w-4 text-[#167B48] shrink-0" />
                      <span>
                        Koordinat: {customer.latitude}, {customer.longitude}
                        {shippingQuote.distanceKm !== null && ` (~${shippingQuote.distanceKm} km dari Purwokerto)`}
                      </span>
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

              {/* Courier Selection (J&T & JNE Auto-Calculated from Purwokerto) */}
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-[#263B32] flex items-center gap-2">
                    <Truck className="h-4 w-4 text-[#104735]" />
                    <span>Metode Pengiriman (J&amp;T / JNE)</span>
                  </label>
                  <span className="text-[11px] font-medium text-[#167B48]">
                    Dikirim dari Purwokerto &bull; {shippingQuote.zoneLabel}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {shippingQuote.rates.map((c) => (
                    <label
                      key={c.id}
                      className={`flex items-center justify-between p-3.5 rounded-2xl border cursor-pointer transition-all ${
                        selectedCourier.id === c.id
                          ? "border-2 border-black bg-white shadow-xs"
                          : "border-[#E6E3D9] bg-white hover:bg-[#F7F4EC]/40"
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <input
                          type="radio"
                          name="courier"
                          checked={selectedCourier.id === c.id}
                          onChange={() => setSelectedCourierId(c.id)}
                          className="text-black focus:ring-black shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-[#263B32]">{c.name}</p>
                          <p className="text-[11px] text-[#68746D] truncate">{c.service}</p>
                        </div>
                      </div>
                      <span className="text-xs font-bold text-[#263B32] shrink-0 ml-2">
                        {subtotal >= FREE_SHIPPING_LIMIT ? "GRATIS" : `Rp ${c.fee.toLocaleString("id-ID")}`}
                      </span>
                    </label>
                  ))}
                </div>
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
                  Atur apakah ingin beli frame saja atau pasang lensa resep (minus, silinder, plus). Jika memilih lensa, seluruh ukuran resep wajib diisi lengkap.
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

                  const isShaking = shakingItemId === item.variantId;
                  const missingFields = missingFieldsByItem[item.variantId] || [];

                  return (
                    <div
                      id={`rx-card-${item.variantId}`}
                      key={item.variantId}
                      className={`rounded-2xl border p-5 space-y-4 transition-all duration-300 ${
                        isShaking
                          ? "animate-shake border-rose-500 bg-rose-50/30 ring-2 ring-rose-200"
                          : "border-[#E6E3D9] bg-stone-50/50"
                      }`}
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
                            <Glasses className="h-6 w-6 text-stone-400 m-auto" />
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
                            className={`p-3 rounded-xl border text-xs font-bold text-center transition-all cursor-pointer ${
                              !rx.lensOptionId
                                ? "border-[#104735] bg-white text-[#104735] shadow-2xs ring-1 ring-[#104735]"
                                : "border-[#E6E3D9] bg-white/50 text-stone-600 hover:bg-white"
                            }`}
                          >
                            Beli Frame Saja
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              const defaultLens = lensOptions.find((l) => l.id !== "lens-frame-only") || lensOptions[0];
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
                            className={`p-3 rounded-xl border text-xs font-bold text-center transition-all cursor-pointer ${
                              rx.lensOptionId
                                ? "border-[#104735] bg-white text-[#104735] shadow-2xs ring-1 ring-[#104735]"
                                : "border-[#E6E3D9] bg-white/50 text-stone-600 hover:bg-white"
                            }`}
                          >
                            + Pasang Lensa Resep
                          </button>
                        </div>
                      </div>

                      {/* If Lens Selected, Choose 2-Tier Lens Package (Lensa Standar vs Lensa Premium HOYA) */}
                      {rx.lensOptionId && (() => {
                        const standardLenses = lensOptions.filter(
                          (l) => l.id !== "lens-frame-only" && l.tier !== "premium"
                        );
                        const premiumLenses = lensOptions.filter((l) => l.tier === "premium");
                        const currentLens = lensOptions.find((l) => l.id === rx.lensOptionId);
                        const activeTier: "standard" | "premium" =
                          currentLens?.tier === "premium" ? "premium" : "standard";
                        const activeList = activeTier === "premium" ? premiumLenses : standardLenses;

                        return (
                        <div className="space-y-4 pt-2 border-t border-[#E6E3D9]">
                          {/* Tier Tabs (2 Pilihan Terpisah) */}
                          <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-2">
                              Pilih Kategori Lensa <span className="text-rose-500">*</span>
                            </label>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                              <button
                                type="button"
                                onClick={() => {
                                  const firstStd = standardLenses[0];
                                  if (!firstStd) return;
                                  setItemRxConfig((prev) => ({
                                    ...prev,
                                    [item.variantId]: {
                                      ...prev[item.variantId],
                                      lensOptionId: firstStd.id,
                                    },
                                  }));
                                  updateLensOption(item.variantId, firstStd.id, firstStd.name, firstStd.price);
                                }}
                                className={`flex items-center justify-between rounded-xl border px-3.5 py-3 text-left transition-all cursor-pointer ${
                                  activeTier === "standard"
                                    ? "border-[#104735] bg-white text-[#104735] ring-1 ring-[#104735] shadow-2xs"
                                    : "border-[#E6E3D9] bg-white/60 text-stone-600 hover:bg-white"
                                }`}
                              >
                                <div className="space-y-0.5">
                                  <span className="text-xs font-bold block">Lensa Standar</span>
                                  <span className="text-[10.5px] font-medium text-stone-500 block">
                                    Mulai Rp 90.000
                                  </span>
                                </div>
                                {activeTier === "standard" && <Check className="h-4 w-4 text-[#104735] shrink-0" />}
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  const firstPrem = premiumLenses[0];
                                  if (!firstPrem) return;
                                  setItemRxConfig((prev) => ({
                                    ...prev,
                                    [item.variantId]: {
                                      ...prev[item.variantId],
                                      lensOptionId: firstPrem.id,
                                    },
                                  }));
                                  updateLensOption(item.variantId, firstPrem.id, firstPrem.name, firstPrem.price);
                                }}
                                className={`flex items-center justify-between rounded-xl border px-3.5 py-3 text-left transition-all cursor-pointer ${
                                  activeTier === "premium"
                                    ? "border-[#104735] bg-white text-[#104735] ring-1 ring-[#104735] shadow-2xs"
                                    : "border-[#E6E3D9] bg-white/60 text-stone-600 hover:bg-white"
                                }`}
                              >
                                <div className="space-y-0.5">
                                  <div className="flex items-center gap-2">
                                    <Image
                                      src="/marketplace/hoya-logo.svg"
                                      alt="HOYA"
                                      width={46}
                                      height={14}
                                      unoptimized
                                      className="h-3.5 w-auto object-contain shrink-0"
                                    />
                                    <span className="text-xs font-bold">Lensa Premium</span>
                                  </div>
                                  <span className="text-[10.5px] font-medium text-stone-500 block">
                                    Mulai Rp 350.000
                                  </span>
                                </div>
                                {activeTier === "premium" && <Check className="h-4 w-4 text-[#104735] shrink-0" />}
                              </button>
                            </div>
                          </div>

                          {/* Tier Lens Options */}
                          <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-2">
                              Pilih Paket {activeTier === "premium" ? "Lensa Premium (HOYA)" : "Lensa Standar"} <span className="text-rose-500">*</span>
                            </label>
                            <div className="space-y-2">
                              {activeList.map((lens) => {
                                const isSelected = rx.lensOptionId === lens.id;
                                return (
                                  <button
                                    key={lens.id}
                                    type="button"
                                    onClick={() => {
                                      setItemRxConfig((prev) => ({
                                        ...prev,
                                        [item.variantId]: {
                                          ...prev[item.variantId],
                                          lensOptionId: lens.id,
                                        },
                                      }));
                                      updateLensOption(item.variantId, lens.id, lens.name, lens.price);
                                    }}
                                    className={`flex w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-xs transition-all cursor-pointer text-left ${
                                      isSelected
                                        ? "border-[#104735] bg-white ring-1 ring-[#104735] shadow-2xs"
                                        : "border-[#E6E3D9] bg-white/70 hover:bg-white"
                                    }`}
                                  >
                                    <div className="flex items-center gap-2.5 min-w-0">
                                      <span
                                        className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                                          isSelected
                                            ? "border-[#104735] bg-[#104735] text-white"
                                            : "border-stone-300 bg-white"
                                        }`}
                                      >
                                        {isSelected && <Check className="h-2.5 w-2.5" />}
                                      </span>
                                      <div className="min-w-0">
                                        <div className="flex items-center gap-1.5 flex-wrap">
                                          {lens.brandLogoUrl && (
                                            <Image
                                              src={lens.brandLogoUrl}
                                              alt="HOYA"
                                              width={48}
                                              height={14}
                                              unoptimized
                                              className="h-3.5 w-auto object-contain shrink-0"
                                            />
                                          )}
                                          <span className="font-bold text-[#263B32]">{lens.name}</span>
                                        </div>
                                        {lens.features?.[0] && (
                                          <p className="text-[10.5px] text-stone-500 truncate mt-0.5">
                                            {lens.features[0]}
                                          </p>
                                        )}
                                      </div>
                                    </div>
                                    <span className="font-bold text-[#104735] tabular-nums shrink-0">
                                      +Rp {lens.price.toLocaleString("id-ID")}
                                    </span>
                                  </button>
                                );
                              })}
                            </div>
                          </div>

                          {/* Choose Prescription Submission Mode */}
                          <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-2">
                              Metode Input Ukuran Resep Kacamata <span className="text-rose-500">*</span>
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
                                className={`p-3 rounded-xl border text-xs font-bold text-center transition-all cursor-pointer ${
                                  rx.prescriptionType === "manual"
                                    ? "border-[#104735] bg-white text-[#104735] ring-1 ring-[#104735]"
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
                                className={`p-3 rounded-xl border text-xs font-bold text-center transition-all cursor-pointer ${
                                  rx.prescriptionType === "upload"
                                    ? "border-[#104735] bg-white text-[#104735] ring-1 ring-[#104735]"
                                    : "border-[#E6E3D9] bg-white/50 text-stone-600"
                                }`}
                              >
                                Upload Foto Resep Dokter
                              </button>
                            </div>
                          </div>

                          {/* Manual Input Form (Responsive & Crisp on mobile) */}
                          {rx.prescriptionType === "manual" && (
                            <div className="rounded-xl border border-[#E6E3D9] bg-white p-3.5 sm:p-4 space-y-3.5">
                              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 pb-2 border-b border-stone-100">
                                <p className="text-xs font-bold text-[#104735]">
                                  Ukuran Resep (OD = Kanan, OS = Kiri)
                                </p>
                                <span className="text-[10px] text-rose-600 font-bold bg-rose-50 border border-rose-100 px-2.5 py-0.5 rounded-full w-fit">
                                  * Wajib Diisi Lengkap
                                </span>
                              </div>

                              {/* Right Eye (OD) */}
                              <div>
                                <p className="text-[11px] font-bold text-stone-800 mb-1.5 flex items-center gap-1.5">
                                  <span className="h-1.5 w-1.5 rounded-full bg-[#104735]" />
                                  <span>Mata Kanan (OD)</span>
                                </p>
                                <div className="grid grid-cols-3 gap-2">
                                  <div>
                                    <label className="text-[10px] font-bold text-stone-500 uppercase block mb-0.5">
                                      OD SPH <span className="text-rose-500">*</span>
                                    </label>
                                    <input
                                      type="text"
                                      placeholder="-2.00"
                                      value={rx.manualPrescription.odSph || ""}
                                      onChange={(e) => handleManualRxChange(item.variantId, "odSph", e.target.value)}
                                      className={`w-full rounded-xl border p-2 text-xs font-mono font-medium text-center text-[#263B32] focus:outline-none focus:border-[#104735] ${
                                        missingFields.includes("odSph") ? "border-rose-500 bg-rose-50 ring-1 ring-rose-300" : "border-[#E6E3D9]"
                                      }`}
                                    />
                                  </div>
                                  <div>
                                    <label className="text-[10px] font-bold text-stone-500 uppercase block mb-0.5">OD CYL</label>
                                    <input
                                      type="text"
                                      placeholder="-0.50"
                                      value={rx.manualPrescription.odCyl || ""}
                                      onChange={(e) => handleManualRxChange(item.variantId, "odCyl", e.target.value)}
                                      className="w-full rounded-xl border border-[#E6E3D9] p-2 text-xs font-mono font-medium text-center text-[#263B32] focus:outline-none focus:border-[#104735]"
                                    />
                                  </div>
                                  <div>
                                    <label className="text-[10px] font-bold text-stone-500 uppercase block mb-0.5">
                                      OD AXIS {rx.manualPrescription.odCyl ? <span className="text-rose-500">*</span> : null}
                                    </label>
                                    <input
                                      type="text"
                                      placeholder="180"
                                      value={rx.manualPrescription.odAxis || ""}
                                      onChange={(e) => handleManualRxChange(item.variantId, "odAxis", e.target.value)}
                                      className={`w-full rounded-xl border p-2 text-xs font-mono font-medium text-center text-[#263B32] focus:outline-none focus:border-[#104735] ${
                                        missingFields.includes("odAxis") ? "border-rose-500 bg-rose-50 ring-1 ring-rose-300" : "border-[#E6E3D9]"
                                      }`}
                                    />
                                  </div>
                                </div>
                              </div>

                              {/* Left Eye (OS) */}
                              <div>
                                <p className="text-[11px] font-bold text-stone-800 mb-1.5 flex items-center gap-1.5">
                                  <span className="h-1.5 w-1.5 rounded-full bg-[#104735]" />
                                  <span>Mata Kiri (OS)</span>
                                </p>
                                <div className="grid grid-cols-3 gap-2">
                                  <div>
                                    <label className="text-[10px] font-bold text-stone-500 uppercase block mb-0.5">
                                      OS SPH <span className="text-rose-500">*</span>
                                    </label>
                                    <input
                                      type="text"
                                      placeholder="-1.75"
                                      value={rx.manualPrescription.osSph || ""}
                                      onChange={(e) => handleManualRxChange(item.variantId, "osSph", e.target.value)}
                                      className={`w-full rounded-xl border p-2 text-xs font-mono font-medium text-center text-[#263B32] focus:outline-none focus:border-[#104735] ${
                                        missingFields.includes("osSph") ? "border-rose-500 bg-rose-50 ring-1 ring-rose-300" : "border-[#E6E3D9]"
                                      }`}
                                    />
                                  </div>
                                  <div>
                                    <label className="text-[10px] font-bold text-stone-500 uppercase block mb-0.5">OS CYL</label>
                                    <input
                                      type="text"
                                      placeholder="0"
                                      value={rx.manualPrescription.osCyl || ""}
                                      onChange={(e) => handleManualRxChange(item.variantId, "osCyl", e.target.value)}
                                      className="w-full rounded-xl border border-[#E6E3D9] p-2 text-xs font-mono font-medium text-center text-[#263B32] focus:outline-none focus:border-[#104735]"
                                    />
                                  </div>
                                  <div>
                                    <label className="text-[10px] font-bold text-stone-500 uppercase block mb-0.5">
                                      OS AXIS {rx.manualPrescription.osCyl ? <span className="text-rose-500">*</span> : null}
                                    </label>
                                    <input
                                      type="text"
                                      placeholder="90"
                                      value={rx.manualPrescription.osAxis || ""}
                                      onChange={(e) => handleManualRxChange(item.variantId, "osAxis", e.target.value)}
                                      className={`w-full rounded-xl border p-2 text-xs font-mono font-medium text-center text-[#263B32] focus:outline-none focus:border-[#104735] ${
                                        missingFields.includes("osAxis") ? "border-rose-500 bg-rose-50 ring-1 ring-rose-300" : "border-[#E6E3D9]"
                                      }`}
                                    />
                                  </div>
                                </div>
                              </div>

                              {/* Pupillary Distance (PD) */}
                              <div>
                                <label className="text-[10px] font-bold text-stone-600 uppercase block mb-0.5">
                                  PD (Pupillary Distance / Jarak Pupil mm) <span className="text-rose-500">*</span>
                                </label>
                                <input
                                  type="text"
                                  placeholder="62 (Standar umum: 58 - 66 mm)"
                                  value={rx.manualPrescription.pd || ""}
                                  onChange={(e) => handleManualRxChange(item.variantId, "pd", e.target.value)}
                                  className={`w-full rounded-xl border p-2.5 text-xs font-mono text-[#263B32] focus:outline-none focus:border-[#104735] ${
                                    missingFields.includes("pd") ? "border-rose-500 bg-rose-50 ring-1 ring-rose-300" : "border-[#E6E3D9]"
                                  }`}
                                />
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
                                      updatePrescription(item.variantId, "upload", undefined, undefined);
                                    }}
                                    className="text-stone-400 hover:text-stone-700 cursor-pointer"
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
                        );
                      })()}
                    </div>
                  );
                })}
              </div>

              <div className="pt-4 flex items-center justify-start">
                <button
                  type="button"
                  onClick={() => {
                    setCurrentStep(1);
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#E6E3D9] bg-white px-5 py-2.5 text-xs font-bold text-stone-600 hover:bg-stone-50 transition-all cursor-pointer"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>Kembali ke Alamat</span>
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: METODE PEMBAYARAN (CLEAN, NO OVERLAYS) */}
          {currentStep === 3 && (
            <div className="rounded-3xl border border-[#E6E3D9] bg-white p-6 sm:p-8 shadow-sm space-y-6">
              <div className="border-b border-[#E6E3D9] pb-4">
                <h2 className="text-lg font-bold text-[#263B32] flex items-center gap-2">
                  <CreditCard className="h-5 w-5 text-[#104735]" />
                  <span>3. Metode Pembayaran</span>
                </h2>
                <p className="text-xs text-[#68746D] mt-1">
                  Pilih cara pembayaran resmi Optik I See You. Pembayaran akan diverifikasi langsung oleh Admin CS.
                </p>
              </div>

              <div className="space-y-3">
                {/* QRIS Statis Option (Clean, no extra badges) */}
                <label
                  className={`block p-4 sm:p-5 rounded-2xl border cursor-pointer transition-all ${
                    paymentMethod === "QRIS"
                      ? "border-2 border-black bg-white shadow-xs"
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
                        className="text-black focus:ring-black"
                      />
                      <div>
                        <span className="text-sm font-bold text-[#263B32] block">
                          QRIS Statis
                        </span>
                        <p className="text-xs text-stone-500 mt-0.5">
                          BCA Mobile, Livin Mandiri, BRImo, BNI, GoPay, OVO, DANA, ShopeePay
                        </p>
                      </div>
                    </div>
                    <QrCode className="h-5 w-5 text-stone-600 shrink-0" />
                  </div>
                </label>

                {/* Transfer Bank BCA Option (Clean, no extra badges) */}
                <label
                  className={`block p-4 sm:p-5 rounded-2xl border cursor-pointer transition-all ${
                    paymentMethod === "BCA_TRANSFER"
                      ? "border-2 border-black bg-white shadow-xs"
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
                        className="text-black focus:ring-black"
                      />
                      <div>
                        <span className="text-sm font-bold text-[#263B32] block">
                          Transfer Bank BCA
                        </span>
                        <p className="text-xs text-stone-500 mt-0.5">
                          BCA Rekening: <strong>{bcaAccountNumber}</strong> a.n. {bcaAccountName}
                        </p>
                      </div>
                    </div>
                    <CreditCard className="h-5 w-5 text-stone-600 shrink-0" />
                  </div>
                </label>
              </div>

              {/* Optional Voucher Box in Step 3 */}
              <div className="rounded-2xl border border-dashed border-[#E6E3D9] bg-stone-50/50 p-4 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-stone-700">
                  <span className="flex items-center gap-1.5">
                    <Tag className="h-4 w-4 text-[#104735]" />
                    <span>Kode Voucher</span>
                  </span>
                  <span className="text-stone-400 font-normal text-[11px]">(Opsional)</span>
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Masukkan kode voucher (opsional)"
                    value={voucherCode}
                    onChange={(e) => setVoucherCode(e.target.value.toUpperCase())}
                    className="flex-1 rounded-xl border border-[#E6E3D9] bg-white px-3.5 py-2 text-xs font-mono uppercase tracking-wider text-[#263B32] focus:outline-none focus:border-[#104735]"
                  />
                  <button
                    type="button"
                    onClick={handleApplyVoucher}
                    className="rounded-xl bg-[#104735] hover:bg-[#167B48] text-white px-4 py-2 text-xs font-bold transition-all cursor-pointer"
                  >
                    Terapkan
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
                  onClick={() => {
                    setCurrentStep(2);
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#E6E3D9] bg-white px-5 py-2.5 text-xs font-bold text-[#68746D] hover:text-[#104735] hover:border-[#104735] transition-all cursor-pointer"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>Kembali ke Lensa</span>
                </button>

                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={handleFinalSubmit}
                  className="inline-flex items-center gap-2 rounded-full bg-black hover:bg-stone-800 text-white px-8 py-3.5 text-sm font-bold shadow-md hover:shadow-lg transition-all active:scale-95 disabled:opacity-60 cursor-pointer"
                >
                  {isSubmitting ? (
                    <span>Sedang Membuat Pesanan...</span>
                  ) : (
                    <>
                      <span>Buat Pesanan</span>
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right: Order Summary Sticky Card matching Screenshots 3 & 4 */}
        <div className="lg:col-span-5 sticky top-24">
          <div className="rounded-3xl border border-[#E6E3D9] bg-white p-6 shadow-sm space-y-4">
            <h2 className="text-base font-bold text-[#263B32] pb-3 border-b border-[#E6E3D9]">
              Ringkasan Pesanan
            </h2>

            {/* Item Mini List */}
            <div className="space-y-3 max-h-60 overflow-y-auto pr-1 admin-scrollbar">
              {items.map((item) => {
                const rx = itemRxConfig[item.variantId];
                const lensOption = rx?.lensOptionId ? lensOptions.find((l) => l.id === rx.lensOptionId) : null;
                const itemTotal = (item.price + (lensOption?.price || 0)) * item.quantity;
                const hasDiscount = item.originalPrice && item.originalPrice > item.price;

                return (
                  <div key={item.variantId} className="flex items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="relative h-12 w-12 rounded-xl overflow-hidden bg-stone-50 border border-stone-200 shrink-0">
                        {item.productImage ? (
                          <Image
                            src={item.productImage}
                            alt={item.productName}
                            fill
                            className="object-contain p-1"
                          />
                        ) : (
                          <Glasses className="h-5 w-5 text-stone-400 m-auto" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold text-[#263B32] truncate">{item.productName}</p>
                        <p className="text-[11px] text-[#68746D]">
                          Jumlah: {item.quantity}
                        </p>
                        {lensOption && (
                          <p className="text-[10px] text-emerald-700 font-semibold truncate">
                            + {lensOption.name}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      {hasDiscount && (
                        <p className="text-[11px] text-stone-400 line-through">
                          Rp {(item.originalPrice! * item.quantity).toLocaleString("id-ID")}
                        </p>
                      )}
                      <p className="font-bold text-[#263B32]">
                        Rp {itemTotal.toLocaleString("id-ID")}
                      </p>
                      {hasDiscount && (
                        <p className="text-[10px] font-semibold text-emerald-600">
                          -Rp {((item.originalPrice! - item.price) * item.quantity).toLocaleString("id-ID")}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Promo banner matching Screenshot 3 & 4 */}
            <div className="rounded-2xl border border-rose-100 bg-rose-50/70 p-3.5 text-xs">
              <p className="font-bold text-rose-800">Promo sedang berjalan</p>
              <p className="text-rose-700 text-[11px] mt-0.5">
                {appliedVoucher
                  ? `Voucher ${appliedVoucher.code} berhasil diterapkan.`
                  : "Promo Koleksi Frame & Paket Lensa 2026 sudah diterapkan."}
              </p>
            </div>

            {/* Calculations Breakdown matching Screenshot 3 & 4 */}
            <div className="border-t border-[#E6E3D9] pt-3 space-y-2 text-xs">
              <div className="flex items-center justify-between text-stone-600">
                <span>Harga awal</span>
                <span className="font-medium text-[#263B32]">
                  Rp {(totalOriginalPrice > 0 ? totalOriginalPrice : subtotal).toLocaleString("id-ID")}
                </span>
              </div>

              {(productDiscount > 0 || voucherDiscount > 0) && (
                <div className="flex items-center justify-between text-emerald-600 font-medium">
                  <span>Diskon promo</span>
                  <span>-Rp {(productDiscount + voucherDiscount).toLocaleString("id-ID")}</span>
                </div>
              )}

              <div className="flex items-center justify-between text-stone-600">
                <span>Ongkos kirim</span>
                <span className="font-medium text-[#263B32]">
                  {finalShipping === 0 ? "Rp 0 (Gratis)" : `Rp ${finalShipping.toLocaleString("id-ID")}`}
                </span>
              </div>

              {totalHemat > 0 && (
                <div className="flex items-center justify-between text-emerald-600 font-semibold border-t border-dashed border-stone-200 pt-2">
                  <span>Total hemat</span>
                  <span>-Rp {totalHemat.toLocaleString("id-ID")}</span>
                </div>
              )}

              {/* Final Price Row matching Screenshot 3 & 4 */}
              <div className="flex items-baseline justify-between border-t border-[#E6E3D9] pt-3">
                <div>
                  <span className="text-sm font-bold text-[#263B32] block">Harga final</span>
                  <span className="text-[10px] text-stone-500">Yang Anda bayar</span>
                </div>
                <div className="text-right">
                  {totalHemat > 0 && (
                    <span className="text-xs text-stone-400 line-through block">
                      Rp {(totalOriginalPrice + finalShipping).toLocaleString("id-ID")}
                    </span>
                  )}
                  <span className="text-lg font-black text-black">
                    Rp {grandTotal.toLocaleString("id-ID")}
                  </span>
                </div>
              </div>
            </div>

            {/* Action Buttons matching Screenshots 3 & 4 */}
            <div className="space-y-2.5 pt-2">
              <button
                type="button"
                onClick={() => setIsOrderDetailModalOpen(true)}
                className="w-full flex items-center justify-center gap-2 rounded-xl border border-stone-200 bg-white hover:bg-stone-50 py-3 text-xs font-bold text-[#263B32] transition-all cursor-pointer"
              >
                <FileSearch className="h-4 w-4" />
                <span>Lihat detail pesanan</span>
              </button>

              {/* Step Action Button: Progresses logically through Step 1 -> Step 2 -> Step 3 */}
              {currentStep === 1 && (
                <button
                  type="button"
                  onClick={() => {
                    const err = validateStep1();
                    if (err) {
                      triggerAddressValidation(err);
                    } else {
                      setErrorMsg("");
                      setCurrentStep(2);
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }
                  }}
                  className="w-full flex items-center justify-center gap-2 rounded-xl bg-black hover:bg-stone-800 text-white py-3.5 text-xs font-bold shadow-md transition-all active:scale-[0.99] cursor-pointer"
                >
                  <span>Lanjut: Konfigurasi Lensa &amp; Resep</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              )}

              {currentStep === 2 && (
                <button
                  type="button"
                  onClick={handleProceedToPayment}
                  className="w-full flex items-center justify-center gap-2 rounded-xl bg-black hover:bg-stone-800 text-white py-3.5 text-xs font-bold shadow-md transition-all active:scale-[0.99] cursor-pointer"
                >
                  <span>Lanjut: Pilihan Pembayaran</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              )}

              {currentStep === 3 && (
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={handleFinalSubmit}
                  className="w-full flex items-center justify-center gap-2 rounded-xl bg-black hover:bg-stone-800 text-white py-3.5 text-xs font-bold shadow-md transition-all active:scale-[0.99] disabled:opacity-60 cursor-pointer"
                >
                  {isSubmitting ? "Sedang Memproses..." : "Buat Pesanan & Bayar"}
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  window.dispatchEvent(new CustomEvent("marketplace:open-cart"));
                }}
                className="w-full flex items-center justify-center gap-2 rounded-xl border border-stone-200 bg-white hover:bg-stone-50 py-3 text-xs font-bold text-stone-700 transition-all cursor-pointer"
              >
                Kembali ke Keranjang
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Address Modal (Heykama-style add/edit address popup) */}
      <AddressModal
        isOpen={isAddressModalOpen}
        onClose={() => setIsAddressModalOpen(false)}
        onSave={handleSaveAddress}
        initialData={editingAddress}
      />

      {/* Order Detail Modal (Screenshot 5 popup) */}
      <OrderDetailModal
        isOpen={isOrderDetailModalOpen}
        onClose={() => setIsOrderDetailModalOpen(false)}
        items={items}
        subtotal={subtotal}
        promoDiscount={productDiscount + voucherDiscount}
        shippingFee={finalShipping}
        totalHemat={totalHemat}
        grandTotal={grandTotal}
        appliedVoucherCode={appliedVoucher?.code}
        itemRxConfig={itemRxConfig}
      />
    </div>
  );
}
