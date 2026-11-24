"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import {
  Search,
  Package,
  Truck,
  CheckCircle2,
  Clock,
  AlertCircle,
  ExternalLink,
  ArrowLeft,
  Glasses,
  Copy,
  Check,
  CreditCard,
} from "lucide-react";

interface TrackedItem {
  productName: string;
  variantColor: string;
  quantity: number;
  lensOptionName?: string;
  price: number;
  lensPrice: number;
  image?: string;
}

interface TrackedOrder {
  orderCode: string;
  status: "PENDING_PAYMENT" | "PAYMENT_VERIFIED" | "PROCESSING_LENS" | "SHIPPED" | "DELIVERED" | "CANCELLED";
  paymentMethod: string;
  paymentStatus: string;
  totalAmount: number;
  shippingCourier: string;
  shippingService: string;
  trackingNumber?: string;
  trackingUrl?: string;
  shippedAt?: string;
  deliveredAt?: string;
  customerName: string;
  customerWhatsappMasked: string;
  city: string;
  province: string;
  items: TrackedItem[];
  createdAt: string;
  updatedAt: string;
}

const STATUS_STEPS = [
  { key: "PENDING_PAYMENT", label: "Menunggu Pembayaran", desc: "Pesanan tercatat, menunggu verifikasi transfer / QRIS" },
  { key: "PAYMENT_VERIFIED", label: "Pembayaran Diverifikasi", desc: "Pembayaran terkonfirmasi CS resmi Optik I See You" },
  { key: "PROCESSING_LENS", label: "Pengerjaan Lab Lensa", desc: "Pemotongan & pemasangan lensa di lab CNC otomatis" },
  { key: "SHIPPED", label: "Dalam Pengiriman", desc: "Paket telah diserahkan ke jasa kurir ekspedisi" },
  { key: "DELIVERED", label: "Pesanan Selesai", desc: "Paket kacamata telah tiba di alamat tujuan" },
];

export default function TrackOrderClient() {
  const searchParams = useSearchParams();
  const initialCode = searchParams?.get("query") || searchParams?.get("code") || "";

  const [query, setQuery] = useState(initialCode);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [order, setOrder] = useState<TrackedOrder | null>(null);
  const [csPhone, setCsPhone] = useState("628214601328");
  const [copiedResi, setCopiedResi] = useState(false);

  const performSearch = async (searchTerm: string) => {
    if (!searchTerm.trim()) return;

    setIsLoading(true);
    setErrorMsg("");
    setOrder(null);

    try {
      const res = await fetch(`/api/marketplace/track-order?query=${encodeURIComponent(searchTerm.trim())}`);
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || "Pesanan tidak ditemukan.");
      }

      setOrder(data.order);
      if (data.csWhatsappNumber) setCsPhone(data.csWhatsappNumber);
    } catch (err: any) {
      setErrorMsg(err.message || "Gagal melacak pesanan.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    performSearch(query);
  };

  // Auto-search on mount if URL has search param
  useEffect(() => {
    if (initialCode) {
      setQuery(initialCode);
      performSearch(initialCode);
    }
  }, [initialCode]);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedResi(true);
    setTimeout(() => setCopiedResi(false), 2000);
  };

  const getStepIndex = (status: string) => {
    switch (status) {
      case "PENDING_PAYMENT":
        return 0;
      case "PAYMENT_VERIFIED":
        return 1;
      case "PROCESSING_LENS":
        return 2;
      case "SHIPPED":
        return 3;
      case "DELIVERED":
        return 4;
      case "CANCELLED":
        return -1;
      default:
        return 0;
    }
  };

  const currentStep = order ? getStepIndex(order.status) : 0;

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 py-8 sm:py-12">
      {/* Back button */}
      <div className="mb-6">
        <Link
          href="/marketplace"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-isy-text-secondary hover:text-isy-emerald transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Kembali ke Marketplace</span>
        </Link>
      </div>

      {/* Header - Clean, NO Artificial Badge Pill */}
      <div className="rounded-3xl border border-isy-line bg-white p-6 sm:p-10 shadow-sm">
        <div className="border-b border-isy-line pb-6">
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-isy-ink">
            Lacak Pesanan Kacamata
          </h1>
          <p className="mt-2 text-xs sm:text-sm text-isy-text-secondary leading-relaxed">
            Pantau status verifikasi pembayaran, proses lab lensa CNC, dan nomor resi pengiriman kacamata pesananmu secara real-time.
          </p>
        </div>

        {/* Search Form */}
        <form onSubmit={handleSearch} className="mt-6">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" />
              <input
                type="text"
                placeholder="Masukkan Kode Pesanan (contoh: ISY-2611-XXXX) atau No. WhatsApp"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full rounded-xl border border-isy-line bg-stone-50/50 pl-10 pr-4 py-3 text-sm text-isy-ink focus:border-isy-emerald focus:bg-white focus:outline-none transition-all"
              />
            </div>
            <button
              type="submit"
              disabled={isLoading || !query.trim()}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-isy-emerald hover:bg-isy-emerald-hover px-6 py-3 text-sm font-bold text-white shadow-md active:scale-95 transition-all disabled:opacity-60 cursor-pointer shrink-0"
            >
              {isLoading ? <span>Mencari...</span> : <span>Lacak Pesanan</span>}
            </button>
          </div>
        </form>

        {errorMsg && (
          <div className="mt-6 flex items-center gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs font-semibold text-rose-800 animate-in fade-in duration-150">
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
            <span>{errorMsg}</span>
          </div>
        )}
      </div>

      {/* Order Tracking Result */}
      {order && (
        <div className="mt-8 space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-200">
          {/* Order Header Summary */}
          <div className="rounded-3xl border border-isy-line bg-white p-6 sm:p-8 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-isy-line pb-6">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-stone-400">
                  Kode Pesanan
                </span>
                <h2 className="text-xl sm:text-2xl font-black font-mono text-isy-emerald">
                  {order.orderCode}
                </h2>
                <p className="text-xs text-stone-500 mt-1">
                  Dipesan oleh <strong className="text-stone-800">{order.customerName}</strong> ({order.customerWhatsappMasked}) • Tujuan {order.city}, {order.province}
                </p>
              </div>

              <div className="flex flex-col items-start sm:items-end">
                <span className="text-xs font-bold uppercase tracking-wider text-stone-400">
                  Total Transaksi
                </span>
                <span className="text-xl sm:text-2xl font-black text-isy-ink">
                  Rp {order.totalAmount.toLocaleString("id-ID")}
                </span>
                <span className="text-xs font-semibold text-stone-500">
                  Metode: {order.paymentMethod === "bca" ? "Transfer Bank BCA" : "QRIS Statis Resmi"}
                </span>
              </div>
            </div>

            {/* Stepper Status */}
            {order.status === "CANCELLED" ? (
              <div className="mt-6 rounded-2xl bg-rose-50 border border-rose-200 p-5 text-center text-rose-800">
                <p className="text-sm font-bold">Pesanan ini telah dibatalkan.</p>
                <p className="text-xs text-rose-600 mt-1">
                  Untuk informasi lebih lanjut, silakan hubungi tim Customer Service kami via WhatsApp.
                </p>
              </div>
            ) : (
              <div className="mt-8">
                <div className="relative">
                  {/* Progress Line */}
                  <div className="hidden md:block absolute top-4 left-6 right-6 h-0.5 bg-stone-200 -z-0">
                    <div
                      className="h-full bg-isy-emerald transition-all duration-500"
                      style={{
                        width: `${(currentStep / (STATUS_STEPS.length - 1)) * 100}%`,
                      }}
                    />
                  </div>

                  {/* Step Circles */}
                  <div className="grid grid-cols-1 md:grid-cols-5 gap-4 relative z-10">
                    {STATUS_STEPS.map((step, idx) => {
                      const isCompleted = idx < currentStep;
                      const isCurrent = idx === currentStep;

                      return (
                        <div key={step.key} className="flex md:flex-col items-center md:text-center gap-3 md:gap-2">
                          <div
                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-all ${
                              isCompleted
                                ? "bg-isy-emerald text-white"
                                : isCurrent
                                ? "bg-isy-emerald ring-4 ring-emerald-100 text-white animate-pulse"
                                : "bg-stone-200 text-stone-500"
                            }`}
                          >
                            {isCompleted ? <CheckCircle2 className="h-4 w-4" /> : idx + 1}
                          </div>
                          <div>
                            <p
                              className={`text-xs font-bold leading-tight ${
                                isCurrent
                                  ? "text-isy-emerald"
                                  : isCompleted
                                  ? "text-isy-ink"
                                  : "text-stone-400"
                              }`}
                            >
                              {step.label}
                            </p>
                            <p className="text-[11px] text-stone-500 mt-0.5 leading-snug line-clamp-2">
                              {step.desc}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* Link back to Payment & Proof Upload if not yet verified */}
            {order.paymentStatus !== "PAID" && (
              <div className="mt-6 rounded-2xl border-2 border-[#104735]/20 bg-[#F7F4EC] p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xs">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-amber-500 animate-pulse" />
                    <h4 className="text-sm font-bold text-[#104735]">
                      Instruksi Pembayaran &amp; Kirim Bukti Transfer
                    </h4>
                  </div>
                  <p className="text-xs text-[#68746D]">
                    Ingin melihat barcode QRIS statis, nomor rekening BCA, atau mengunggah ulang bukti pembayaran?
                  </p>
                </div>
                <Link
                  href={`/marketplace/pembayaran/${order.orderCode}`}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-[#104735] hover:bg-[#167B48] px-5 py-3 text-xs font-bold text-white shadow-md active:scale-95 transition-all shrink-0 cursor-pointer"
                >
                  <CreditCard className="h-4 w-4" />
                  <span>Kirim Bukti Pembayaran &amp; Bayar →</span>
                </Link>
              </div>
            )}

            {/* Courier & Resi Info (If Shipped) */}
            {order.shippingCourier && (
              <div className="mt-8 rounded-2xl bg-stone-50 border border-isy-line p-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white border border-isy-line text-isy-emerald">
                      <Truck className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-stone-400">
                        Ekspedisi Pengiriman
                      </p>
                      <p className="text-sm font-bold text-isy-ink">
                        {order.shippingCourier.toUpperCase()} — {order.shippingService}
                      </p>
                    </div>
                  </div>

                  {order.trackingNumber ? (
                    <div className="flex items-center gap-2">
                      <div className="rounded-xl bg-white border border-isy-line px-3.5 py-1.5 font-mono text-xs font-bold text-isy-ink">
                        {order.trackingNumber}
                      </div>
                      <button
                        type="button"
                        onClick={() => copyToClipboard(order.trackingNumber!)}
                        className="rounded-xl border border-isy-line bg-white p-2 text-stone-600 hover:text-isy-emerald transition-colors"
                        title="Salin No. Resi"
                      >
                        {copiedResi ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
                      </button>
                      {order.trackingUrl && (
                        <a
                          href={order.trackingUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-xl bg-isy-emerald px-3.5 py-2 text-xs font-bold text-white hover:bg-isy-emerald-hover transition-colors"
                        >
                          <span>Cek di Web Kurir</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  ) : (
                    <span className="text-xs font-semibold text-stone-500 italic">
                      Resi akan diinput setelah paket diserahkan ke kurir
                    </span>
                  )}
                </div>
              </div>
            )}

            {/* Items in Order */}
            <div className="mt-8 border-t border-isy-line pt-6">
              <h3 className="text-sm font-bold uppercase tracking-wider text-stone-700 mb-4">
                Daftar Kacamata dalam Pesanan ({order.items.length} item)
              </h3>
              <div className="space-y-3">
                {order.items.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between gap-4 rounded-2xl border border-isy-line bg-stone-50/50 p-4"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="relative h-14 w-14 shrink-0 rounded-xl overflow-hidden bg-white border border-isy-line flex items-center justify-center">
                        {item.image ? (
                          <Image
                            src={item.image}
                            alt={item.productName}
                            fill
                            className="object-contain p-1"
                          />
                        ) : (
                          <Glasses className="h-6 w-6 text-stone-400" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <h4 className="text-sm font-bold text-isy-ink truncate">
                          {item.productName}
                        </h4>
                        <p className="text-xs text-stone-500">
                          Warna: <strong className="text-stone-700">{item.variantColor}</strong> • Qty: {item.quantity}x
                        </p>
                        {item.lensOptionName && (
                          <p className="text-[11px] text-isy-emerald font-semibold mt-0.5">
                            Paket Lensa: {item.lensOptionName}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="text-sm font-bold text-isy-ink">
                        Rp {((item.price + (item.lensPrice || 0)) * item.quantity).toLocaleString("id-ID")}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Direct CS WhatsApp Help Link */}
            <div className="mt-8 border-t border-isy-line pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
              <p className="text-xs text-stone-500 text-center sm:text-left">
                Ada pertanyaan mengenai progres pesanan atau ingin konfirmasi pembayaran langsung ke CS?
              </p>
              <a
                href={`https://wa.me/${csPhone}?text=${encodeURIComponent(
                  `Halo CS Optik I See You, saya ingin konfirmasi/menanyakan status pesanan nomor: ${order.orderCode}`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 rounded-2xl bg-[#25D366] hover:bg-[#20bd5a] px-6 py-3 text-xs sm:text-sm font-bold text-white shadow-md hover:shadow-lg transition-all active:scale-95 shrink-0 cursor-pointer"
              >
                <Image
                  src="/logo/Logo-Whatsapp.png"
                  alt="WhatsApp CS"
                  width={22}
                  height={22}
                  className="h-5 w-5 object-contain"
                />
                <span>Tanya CS WhatsApp Resmi</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
