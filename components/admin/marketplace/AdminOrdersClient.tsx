"use client";

import { useState, useEffect, useMemo } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import Link from "next/link";
import {
  Search,
  CheckCircle2,
  Clock,
  Truck,
  Package,
  AlertCircle,
  Copy,
  Check,
  Eye,
  X,
  Phone,
  FileText,
  RefreshCw,
  ExternalLink,
  ShieldCheck,
  Send,
  AlertTriangle,
  MapPin,
  Calendar,
  CreditCard,
  ChevronRight,
  ShoppingBag,
  Sparkles,
  MessageSquare,
} from "lucide-react";
import { MarketplaceOrder, OrderStatus } from "@/lib/marketplace/types";
import { usePublicUrl } from "@/lib/publicUrl";

interface AdminOrdersClientProps {
  initialOrders?: MarketplaceOrder[];
}

function ModalPortal({ children }: { children: React.ReactNode }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);
  if (!mounted || typeof document === "undefined") return null;
  return createPortal(children, document.body);
}

export default function AdminOrdersClient({
  initialOrders = [],
}: AdminOrdersClientProps) {
  const publicLacakUrl = usePublicUrl("/marketplace/lacak");
  const publicShopUrl = usePublicUrl("/marketplace");
  const [orders, setOrders] = useState<MarketplaceOrder[]>(initialOrders);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<string>("ALL");
  const [selectedOrder, setSelectedOrder] = useState<MarketplaceOrder | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  // Dedicated Modals state
  const [orderToVerify, setOrderToVerify] = useState<MarketplaceOrder | null>(null);
  const [orderToShip, setOrderToShip] = useState<MarketplaceOrder | null>(null);
  const [orderToCancel, setOrderToCancel] = useState<MarketplaceOrder | null>(null);

  // Ship form inputs
  const [shipCourier, setShipCourier] = useState("JNE Express");
  const [shipTrackingNumber, setShipTrackingNumber] = useState("");
  const [shipNotes, setShipNotes] = useState("");
  const [cancelReason, setCancelReason] = useState("");

  // Instant in-memory counts computation (0ms latency)
  const counts = useMemo(() => ({
    all: orders.length,
    waitingPayment: orders.filter((o) => o.orderStatus === "WAITING_PAYMENT").length,
    processingLens: orders.filter(
      (o) => o.orderStatus === "PROCESSING" || o.orderStatus === "PAID"
    ).length,
    shipped: orders.filter((o) => o.orderStatus === "SHIPPED").length,
    completed: orders.filter((o) => o.orderStatus === "COMPLETED").length,
    cancelled: orders.filter((o) => o.orderStatus === "CANCELLED").length,
  }), [orders]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Background refresh without blocking UI
  const fetchOrders = async () => {
    setIsRefreshing(true);
    try {
      const res = await fetch("/api/admin/marketplace/orders?status=ALL");
      const data = await res.json();
      if (data.success && Array.isArray(data.orders)) {
        setOrders(data.orders);
      }
    } catch (err) {
      console.error("Gagal memuat pesanan:", err);
      showToast("Gagal menyinkronkan data pesanan.");
    } finally {
      setIsRefreshing(false);
    }
  };

  const copyToClipboard = (text: string, code: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
    showToast(`Disalin: ${text}`);
  };

  // Instant in-memory filter by activeTab AND search query (0ms latency, zero layout shift)
  const filteredOrders = useMemo(() => {
    let result = orders;

    // 1. Tab filter
    if (activeTab !== "ALL") {
      if (activeTab === "PENDING_VERIFICATION") {
        result = result.filter(
          (o) => o.orderStatus === "WAITING_PAYMENT" || o.paymentStatus === "PENDING"
        );
      } else if (activeTab === "PROCESSING") {
        result = result.filter(
          (o) => o.orderStatus === "PROCESSING" || o.orderStatus === "PAID"
        );
      } else {
        result = result.filter((o) => o.orderStatus === activeTab);
      }
    }

    // 2. Search query filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter((o) => {
        const matchCode = o.orderCode.toLowerCase().includes(q);
        const matchName = o.customer.fullName.toLowerCase().includes(q);
        const matchPhone = o.customer.phone.includes(q);
        const matchCity = o.customer.city?.toLowerCase().includes(q) || false;
        const matchProduct = o.items.some((i) =>
          i.productName.toLowerCase().includes(q)
        );
        return matchCode || matchName || matchPhone || matchCity || matchProduct;
      });
    }

    return result;
  }, [orders, activeTab, searchQuery]);

  // Handle Confirmed ACC Pembayaran
  const handleConfirmVerifyPayment = async () => {
    if (!orderToVerify) return;
    const order = orderToVerify;

    setActionLoading(true);
    try {
      const res = await fetch("/api/admin/marketplace/orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: order.id,
          action: "verify_payment",
          notes: `Diverifikasi & di-ACC oleh CS via WhatsApp`,
        }),
      });

      const data = await res.json();
      if (data.success) {
        showToast(`Pesanan ${order.orderCode} berhasil di-ACC! Status: Diproses Lab Lensa.`);
        setOrders((prev) =>
          prev.map((o) => (o.id === order.id ? data.order : o))
        );
        if (selectedOrder?.id === order.id) {
          setSelectedOrder(data.order);
        }
        setOrderToVerify(null);

        // Open WhatsApp directly to customer
        const cleanPhone = order.customer.phone.replace(/[^0-9]/g, "").replace(/^0/, "62");
        const msg = encodeURIComponent(
          `Halo Kak *${order.customer.fullName}*,\n\nTerima kasih atas konfirmasinya. Pembayaran untuk pesanan kacamata *${order.orderCode}* sebesar *Rp ${order.grandTotal.toLocaleString("id-ID")}* telah berhasil diverifikasi oleh CS Resmi Optik I See You.\n\nSaat ini frame kacamata dan paket lensa resep pilihan Kakak sedang dalam proses antrean pengerjaan di lab faset CNC presisi Optik I See You. Kami akan segera menginfokan kembali nomor resi pengiriman setelah paket diserahkan ke kurir.\n\nLacak status pesanan:\nhttps://optikiseeyou.com/marketplace/lacak?code=${order.orderCode}&token=${order.trackingToken}\n\nSalam hangat,\n*Tim CS Optik I See You*`
        );
        window.open(`https://wa.me/${cleanPhone}?text=${msg}`, "_blank");
      } else {
        alert(data.error || "Gagal memverifikasi pembayaran.");
      }
    } catch (err: any) {
      alert(err.message || "Terjadi kesalahan saat memverifikasi pembayaran.");
    } finally {
      setActionLoading(false);
    }
  };

  // Open dedicated Ship Modal
  const handleOpenShipModal = (order: MarketplaceOrder) => {
    setSelectedOrder(null);
    setOrderToShip(order);
    setShipCourier(order.courierName || "JNE Express");
    setShipTrackingNumber(order.trackingNumber || "");
    setShipNotes("");
  };

  // Submit Courier Tracking Resi
  const handleConfirmShipOrder = async () => {
    if (!orderToShip) return;
    if (!shipTrackingNumber.trim()) {
      alert("Harap masukkan nomor resi kurir.");
      return;
    }

    setActionLoading(true);
    try {
      const res = await fetch("/api/admin/marketplace/orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: orderToShip.id,
          action: "ship",
          courierName: shipCourier,
          trackingNumber: shipTrackingNumber.trim(),
          notes: shipNotes.trim(),
        }),
      });

      const data = await res.json();
      if (data.success) {
        showToast(`Pesanan ${orderToShip.orderCode} berhasil dikirim!`);
        setOrders((prev) =>
          prev.map((o) => (o.id === orderToShip.id ? data.order : o))
        );
        if (selectedOrder?.id === orderToShip.id) {
          setSelectedOrder(data.order);
        }
        const shippedOrder = data.order;
        setOrderToShip(null);

        // Auto open WhatsApp with shipping confirmation
        const cleanPhone = shippedOrder.customer.phone.replace(/[^0-9]/g, "").replace(/^0/, "62");
        const msg = encodeURIComponent(
          `Halo Kak *${shippedOrder.customer.fullName}*,\n\nPesanan kacamata *${shippedOrder.orderCode}* telah selesai dikerjakan di lab lensa dan sudah dikirim melalui kurir *${shipCourier}* dengan rincian:\n\n- *No. Resi:* *${shipTrackingNumber.trim()}*\n\nKakak dapat melacak posisi pesanan secara berkala melalui tautan resmi berikut:\nhttps://optikiseeyou.com/marketplace/lacak?code=${shippedOrder.orderCode}&token=${shippedOrder.trackingToken}\n\nTerima kasih telah mempercayakan penglihatan Anda bersama *Optik I See You*.\n\nSalam hangat,\n*Tim CS Optik I See You*`
        );
        window.open(`https://wa.me/${cleanPhone}?text=${msg}`, "_blank");
      } else {
        alert(data.error || "Gagal memperbarui status pengiriman.");
      }
    } catch (err: any) {
      alert(err.message || "Terjadi kesalahan.");
    } finally {
      setActionLoading(false);
    }
  };

  // Contact Optical Lab WhatsApp directly with prescription specs
  const handleContactLab = (order: MarketplaceOrder) => {
    const item = order.items[0];
    const rx = item?.manualPrescription;
    const labPhone = "62895415614261"; // Central Lab WhatsApp
    const prescriptionText = rx
      ? `\n- R / OD: Sph ${rx.odSph || "0.00"}, Cyl ${rx.odCyl || "-"}, Axis ${rx.odAxis || "-"}°\n- L / OS: Sph ${rx.osSph || "0.00"}, Cyl ${rx.osCyl || "-"}, Axis ${rx.osAxis || "-"}°\n- PD: ${rx.pd || "-"} mm`
      : item?.prescriptionType === "upload"
      ? `\n- Foto Resep Medis: Terlampir di sistem admin (${item.prescriptionFile?.fileUrl || "Lihat di Admin"})`
      : `\n- Frame Saja (Lensa Dummy Pabrik)`;

    const msg = encodeURIComponent(
      `Halo Tim Lab Faset CNC Optik I See You,\n\nMohon konfirmasi status pengerjaan kacamata untuk pesanan berikut:\n- *Kode Pesanan:* ${order.orderCode}\n- *Customer:* ${order.customer.fullName}\n- *Frame:* ${item?.productName || "-"} (${item?.variantColor || "-"})\n- *Paket Lensa:* ${item?.lensOptionName || "-"}${prescriptionText}\n\nApakah kacamata ini sudah selesai difaset dan siap dikirim? Terima kasih.`
    );
    window.open(`https://wa.me/${labPhone}?text=${msg}`, "_blank");
  };

  // Submit Order Cancellation
  const handleConfirmCancelOrder = async () => {
    if (!orderToCancel) return;
    setActionLoading(true);
    try {
      const res = await fetch("/api/admin/marketplace/orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: orderToCancel.id,
          action: "cancel",
          cancellationReason: cancelReason || "Dibatalkan oleh CS / Pembeli",
        }),
      });

      const data = await res.json();
      if (data.success) {
        showToast(`Pesanan ${orderToCancel.orderCode} telah dibatalkan.`);
        setOrders((prev) =>
          prev.map((o) => (o.id === orderToCancel.id ? data.order : o))
        );
        if (selectedOrder?.id === orderToCancel.id) {
          setSelectedOrder(data.order);
        }
        setOrderToCancel(null);
      }
    } catch (err: any) {
      alert(err.message || "Terjadi kesalahan.");
    } finally {
      setActionLoading(false);
    }
  };

  const getStatusBadge = (order: MarketplaceOrder) => {
    switch (order.orderStatus) {
      case "WAITING_PAYMENT":
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-900 border border-amber-300">
            <Clock className="h-3.5 w-3.5 text-amber-600 animate-spin" />
            Menunggu Pembayaran / ACC
          </span>
        );
      case "PROCESSING":
      case "PAID":
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-900 border border-emerald-300">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
            Diproses Lab Lensa (Lunas)
          </span>
        );
      case "SHIPPED":
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-bold text-blue-900 border border-blue-300">
            <Truck className="h-3.5 w-3.5 text-blue-600" />
            Dalam Pengiriman Kurir
          </span>
        );
      case "COMPLETED":
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-100 px-2.5 py-0.5 text-xs font-bold text-teal-900 border border-teal-300">
            <CheckCircle2 className="h-3.5 w-3.5 text-teal-600" />
            Pesanan Selesai
          </span>
        );
      case "CANCELLED":
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-bold text-rose-900 border border-rose-300">
            <AlertCircle className="h-3.5 w-3.5 text-rose-600" />
            Dibatalkan
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-stone-100 px-2.5 py-0.5 text-xs font-bold text-stone-700">
            {order.orderStatus}
          </span>
        );
    }
  };

  return (
    <div className="space-y-5 max-w-7xl mx-auto pb-32 lg:pb-12">
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed bottom-24 lg:bottom-6 right-4 sm:right-6 z-50 flex items-center gap-2 rounded-2xl bg-stone-900 px-4 py-3 text-sm font-semibold text-white shadow-xl animate-in fade-in slide-in-from-bottom-2">
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* ═══ STICKY TOP CONTROL BAR (Title, 1-Screen Tabs, Search) ═══ */}
      <div className="sticky top-0 z-20 bg-isy-ivory pt-3 sm:pt-5 pb-3 -mx-3.5 sm:-mx-6 lg:-mx-8 px-3.5 sm:px-6 lg:px-8 border-b border-stone-200/80 shadow-2xs space-y-2.5 sm:space-y-3">
        {/* Title Header */}
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <h1 className="text-base sm:text-2xl font-bold tracking-tight text-stone-900 leading-snug truncate">
              Pesanan &amp; Verifikasi CS
            </h1>
            <p className="hidden sm:block text-xs text-stone-600 mt-0.5">
              Pantau pesanan masuk secara aktual, ACC pembayaran, dan kelola pengiriman lab lensa.
            </p>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={fetchOrders}
              disabled={isRefreshing}
              className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-2.5 sm:px-3 py-2 text-[11px] sm:text-xs font-bold text-stone-700 hover:bg-stone-50 transition shadow-2xs cursor-pointer active:scale-95 touch-manipulation"
              title="Segarkan pesanan"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? "animate-spin" : ""}`} />
              <span className="hidden sm:inline">{isRefreshing ? "Sinkron..." : "Refresh"}</span>
            </button>
            <a
              href={publicLacakUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#104735] px-2.5 sm:px-3.5 py-2 text-[11px] sm:text-xs font-bold text-white hover:bg-[#167B48] transition shadow-xs active:scale-95 touch-manipulation"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>Lacak</span>
              <span className="hidden sm:inline">Publik</span>
            </a>
          </div>
        </div>

        {/* Single-Row Scrollable Status Pills on Mobile + Wrapped on Desktop */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5 sm:flex-wrap sm:gap-2">
          {[
            { id: "ALL", label: "Semua", count: counts.all },
            {
              id: "PENDING_VERIFICATION",
              label: "Perlu ACC",
              count: counts.waitingPayment,
              urgent: counts.waitingPayment > 0,
            },
            {
              id: "PROCESSING",
              label: "Lab Lensa",
              count: counts.processingLens,
            },
            { id: "SHIPPED", label: "Dikirim", count: counts.shipped },
            { id: "COMPLETED", label: "Selesai", count: counts.completed },
            { id: "CANCELLED", label: "Batal", count: counts.cancelled },
          ].map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`shrink-0 whitespace-nowrap flex items-center gap-1.5 rounded-xl px-3 sm:px-3.5 py-1.5 sm:py-2 text-[11px] sm:text-xs font-bold transition-all cursor-pointer active:scale-95 touch-manipulation min-h-[34px] ${
                  isActive
                    ? "bg-[#104735] text-white shadow-xs"
                    : "bg-white text-stone-700 border border-stone-200/90 hover:bg-stone-50 shadow-2xs"
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`shrink-0 rounded-full px-1.5 py-0.2 text-[9.5px] sm:text-[10px] font-extrabold tabular-nums ${
                    isActive
                      ? "bg-white/25 text-white"
                      : tab.urgent
                      ? "bg-amber-100 text-amber-900 border border-amber-300"
                      : "bg-stone-100 text-stone-600"
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Search Input Bar */}
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari kode pesanan, nama pembeli, atau no. WA..."
            className="w-full rounded-xl border border-stone-200 bg-white py-2 sm:py-2.5 pl-10 pr-10 text-xs sm:text-sm text-stone-900 placeholder:text-stone-400 focus:border-[#104735] focus:outline-hidden focus:ring-1 focus:ring-[#104735] shadow-2xs"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 text-xs font-semibold cursor-pointer"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* ═══ ORDERS LIST CONTAINER (INDEPENDENTLY SCROLLABLE) ═══ */}
      {orders.length === 0 && isRefreshing ? (
        <div className="flex flex-col items-center justify-center p-12 bg-white rounded-3xl border border-stone-200 text-center shadow-2xs">
          <RefreshCw className="h-7 w-7 text-[#104735] animate-spin mb-3" />
          <p className="text-sm font-bold text-stone-700">Memuat data pesanan...</p>
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-12 sm:p-16 bg-white rounded-3xl border border-stone-200 text-center shadow-2xs">
          <div className="h-16 w-16 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center mb-4">
            <ShoppingBag className="h-8 w-8 text-[#104735]" />
          </div>
          <h3 className="text-base sm:text-lg font-bold text-stone-900">
            {searchQuery ? "Pesanan Tidak Ditemukan" : "Belum Ada Pesanan Masuk"}
          </h3>
          <p className="text-xs sm:text-sm text-stone-500 mt-1 max-w-md">
            {searchQuery
              ? `Tidak ada pesanan yang sesuai dengan kata kunci "${searchQuery}". Silakan periksa kembali ejaan kode atau nama pembeli.`
              : "Pesanan baru dari etalase kacamata & lensa resep akan otomatis muncul di sini secara real-time."}
          </p>
          {!searchQuery && (
            <a
              href={publicShopUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#104735] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#167B48] transition shadow-xs"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>Buka Etalase Marketplace</span>
            </a>
          )}
        </div>
      ) : (
        <div className="space-y-3.5">
          {filteredOrders.map((order) => {
            const isWaitingPayment = order.orderStatus === "WAITING_PAYMENT";
            const isProcessing = order.orderStatus === "PROCESSING" || order.orderStatus === "PAID";
            const isShipped = order.orderStatus === "SHIPPED";
            const cleanPhone = order.customer.phone.replace(/[^0-9]/g, "").replace(/^0/, "62");
            const firstItem = order.items[0];

            return (
              <div
                key={order.id}
                className={`rounded-2xl border bg-white p-4 sm:p-5 transition-all shadow-2xs hover:shadow-md ${
                  isWaitingPayment
                    ? "border-amber-300 ring-1 ring-amber-100"
                    : "border-stone-200"
                }`}
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3.5 lg:gap-4">
                  {/* Left Column: Order Code, Date & Customer */}
                  <div className="space-y-2.5 flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="tabular-nums text-sm sm:text-base font-extrabold text-[#104735] tracking-tight truncate">
                          {order.orderCode}
                        </span>
                        <button
                          type="button"
                          onClick={() => copyToClipboard(order.orderCode, order.orderCode)}
                          className="text-stone-400 hover:text-stone-700 transition cursor-pointer shrink-0 p-1"
                          title="Salin Kode Pesanan"
                        >
                          {copiedCode === order.orderCode ? (
                            <Check className="h-3.5 w-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>

                      <span className="text-[11px] text-stone-500 flex items-center gap-1 shrink-0">
                        <Calendar className="h-3 w-3 hidden sm:inline" />
                        {new Date(order.createdAt).toLocaleString("id-ID", {
                          day: "numeric",
                          month: "short",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>

                    <div>{getStatusBadge(order)}</div>

                    {/* Customer Info */}
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-xs sm:text-sm text-stone-700 flex-wrap">
                        <span className="font-bold text-stone-900">{order.customer.fullName}</span>
                        <a
                          href={`https://wa.me/${cleanPhone}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[11px] text-emerald-800 hover:bg-emerald-100 font-semibold transition-colors"
                          title="Buka WhatsApp Pembeli"
                        >
                          <Image
                            src="/logo/Logo-Whatsapp.webp"
                            alt="WA"
                            width={12}
                            height={12}
                            className="h-3 w-3 object-contain"
                          />
                          <span className="tabular-nums">{order.customer.phone}</span>
                        </a>
                      </div>
                      {(order.customer.district || order.customer.city) && (
                        <p className="text-[11px] text-stone-500 truncate capitalize">
                          {[order.customer.district, order.customer.city]
                            .filter(Boolean)
                            .join(", ")
                            .toLowerCase()}
                        </p>
                      )}
                    </div>

                    {/* Items Summary preview */}
                    <div className="flex items-center gap-2 rounded-xl bg-[#FAF7F0] px-2.5 py-2 border border-stone-100 text-xs text-stone-600">
                      <Package className="h-3.5 w-3.5 text-stone-400 shrink-0" />
                      <span className="line-clamp-1">
                        {order.items.length} item:{" "}
                        <strong className="text-stone-800">{firstItem?.productName}</strong>
                        {firstItem?.variantColor && ` (${firstItem.variantColor})`}
                        {firstItem?.lensOptionName && ` + ${firstItem.lensOptionName}`}
                        {order.items.length > 1 && ` (+${order.items.length - 1} lainnya)`}
                      </span>
                    </div>
                  </div>

                  {/* Right Column: Pricing & Quick Actions */}
                  <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end justify-between gap-2.5 pt-2.5 lg:pt-0 border-t lg:border-t-0 border-stone-100 shrink-0">
                    <div className="flex items-center justify-between sm:block text-left lg:text-right">
                      <div className="text-[11px] text-stone-500">
                        Total ({order.paymentMethod === "QRIS" ? "QRIS" : "Transfer BCA"})
                      </div>
                      <div className="text-base sm:text-lg font-black text-[#104735] tabular-nums">
                        Rp {order.grandTotal.toLocaleString("id-ID")}
                      </div>
                      {order.trackingNumber && (
                        <div className="hidden sm:block text-[11px] text-blue-700 font-semibold mt-0.5 tabular-nums">
                          Resi: {order.trackingNumber} ({order.courierName})
                        </div>
                      )}
                    </div>

                    {order.trackingNumber && (
                      <div className="sm:hidden text-[11px] text-blue-700 font-semibold tabular-nums -mt-1">
                        Resi: {order.trackingNumber} ({order.courierName})
                      </div>
                    )}

                    {/* Action Buttons: Clean Mobile Row */}
                    <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 w-full sm:w-auto">
                      {/* ACC Button */}
                      {isWaitingPayment && (
                        <button
                          type="button"
                          onClick={() => setOrderToVerify(order)}
                          className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#104735] px-3.5 py-2.5 text-xs font-bold text-white hover:bg-[#0E3D2E] transition shadow-xs cursor-pointer active:scale-95 touch-manipulation"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span>ACC Bayar</span>
                        </button>
                      )}

                      {/* Lab Processing Actions: Input Resi & WhatsApp Lab */}
                      {isProcessing && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleOpenShipModal(order)}
                            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#104735] px-3 py-2.5 text-xs font-bold text-white hover:bg-[#0E3D2E] transition shadow-xs cursor-pointer active:scale-95 touch-manipulation"
                          >
                            <Truck className="h-3.5 w-3.5" />
                            <span>Input Resi</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleContactLab(order)}
                            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2.5 text-xs font-bold text-emerald-800 hover:bg-emerald-100 transition shadow-2xs cursor-pointer active:scale-95 touch-manipulation"
                            title="Tanyakan status pengerjaan faset kacamata ke Lab Lensa"
                          >
                            <MessageSquare className="h-3.5 w-3.5 text-emerald-700" />
                            <span>Tanya Lab</span>
                          </button>
                        </>
                      )}

                      {/* Detail Pesanan Button */}
                      <button
                        type="button"
                        onClick={() => setSelectedOrder(order)}
                        className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-xs font-bold text-stone-800 hover:bg-stone-50 transition shadow-2xs cursor-pointer active:scale-95 touch-manipulation"
                      >
                        <Eye className="h-3.5 w-3.5 text-stone-500" />
                        <span>Detail</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ═══ ANIMATED ACC CONFIRMATION MODAL (REPLACING BROWSER CONFIRM) ═══ */}
      {orderToVerify && (
        <ModalPortal>
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs overflow-y-auto animate-in fade-in duration-200">
            <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl border border-stone-200 space-y-4 animate-in zoom-in-95 duration-200 my-auto">
              {/* Header Icon */}
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0">
                  <CheckCircle2 className="h-6 w-6 text-emerald-700" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-stone-900 leading-snug">
                    Verifikasi &amp; ACC Pembayaran?
                  </h3>
                  <p className="text-xs text-stone-500">
                    Pastikan bukti transfer atau mutasi rekening telah sesuai.
                  </p>
                </div>
              </div>

              {/* Order Card Preview */}
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4 space-y-2 text-xs">
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-stone-600">Kode Pesanan:</span>
                  <span className="font-mono font-bold text-emerald-900">
                    {orderToVerify.orderCode}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-stone-600">Nama Pembeli:</span>
                  <span className="font-bold text-stone-900">
                    {orderToVerify.customer.fullName}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-stone-600">Metode Bayar:</span>
                  <span className="font-bold text-stone-800">
                    {orderToVerify.paymentMethod === "QRIS" ? "QRIS Statis Merchant" : "Transfer Bank BCA"}
                  </span>
                </div>
                <div className="pt-2 border-t border-emerald-200/80 flex justify-between items-center text-sm">
                  <span className="font-bold text-stone-700">Total Tagihan:</span>
                  <span className="font-black text-[#104735]">
                    Rp {orderToVerify.grandTotal.toLocaleString("id-ID")}
                  </span>
                </div>
              </div>

              {/* Payment Proof Preview */}
              {orderToVerify.paymentProofUrl ? (
                <div className="rounded-2xl border border-stone-200 bg-stone-50 p-3 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-stone-800">Bukti Transfer Pembeli:</span>
                    <a
                      href={orderToVerify.paymentProofUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#104735] font-bold hover:underline inline-flex items-center gap-1"
                    >
                      <span>Buka Penuh</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                  <div className="relative h-44 w-full rounded-xl overflow-hidden border border-stone-200 bg-white">
                    <Image
                      src={orderToVerify.paymentProofUrl}
                      alt="Bukti Pembayaran"
                      fill
                      className="object-contain p-1"
                    />
                  </div>
                </div>
              ) : (
                <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-[11px] text-amber-800 font-medium">
                  Pembeli belum mengunggah foto bukti transfer di halaman pembayaran (atau mengirimnya via WhatsApp).
                </div>
              )}

              <p className="text-[11px] text-stone-500 leading-relaxed">
                Setelah dikonfirmasi, status pesanan otomatis berubah ke <strong>&quot;Diproses Lab Lensa&quot;</strong> dan WhatsApp konfirmasi resmi ke pembeli akan terbuka otomatis.
              </p>

              {/* Actions */}
              <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-stone-100">
                <button
                  type="button"
                  onClick={() => setOrderToVerify(null)}
                  disabled={actionLoading}
                  className="rounded-xl border border-stone-200 px-4 py-2.5 text-xs font-bold text-stone-600 hover:bg-stone-50 transition cursor-pointer"
                >
                  Batal / Periksa Lagi
                </button>
                <button
                  type="button"
                  onClick={handleConfirmVerifyPayment}
                  disabled={actionLoading}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-[#104735] px-5 py-2.5 text-xs font-bold text-white hover:opacity-95 transition shadow-sm cursor-pointer active:scale-95"
                >
                  {actionLoading ? (
                    <RefreshCw className="h-4 w-4 animate-spin" />
                  ) : (
                    <CheckCircle2 className="h-4 w-4" />
                  )}
                  <span>Ya, ACC Pembayaran</span>
                </button>
              </div>
            </div>
          </div>
        </ModalPortal>
      )}

      {/* ═══ DETAIL ORDER MODAL ═══ */}
      {selectedOrder && (
        <ModalPortal>
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs overflow-y-auto animate-in fade-in duration-200">
            <div className="relative flex flex-col w-full max-w-2xl max-h-[90vh] bg-white rounded-3xl shadow-2xl border border-stone-200 overflow-hidden animate-in zoom-in-95 duration-200 my-auto">
              {/* Modal Header */}
              <div className="flex items-center justify-between border-b border-stone-200 px-6 py-4 bg-stone-50/80">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base sm:text-lg font-black text-stone-900">
                    Detail Pesanan: {selectedOrder.orderCode}
                  </h3>
                  {getStatusBadge(selectedOrder)}
                </div>
                <p className="text-xs text-stone-500 mt-0.5">
                  Dibuat pada{" "}
                  {new Date(selectedOrder.createdAt).toLocaleString("id-ID", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="rounded-full p-2 text-stone-400 hover:bg-stone-200 hover:text-stone-700 transition cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Body Scrollable */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6 admin-scrollbar">
              {/* Customer & Address Details */}
              <div className="rounded-2xl border border-stone-200 bg-stone-50/60 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-stone-500 flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-[#104735]" />
                    Penerima &amp; Alamat Pengiriman
                  </span>
                  <a
                    href={`https://wa.me/${selectedOrder.customer.phone.replace(/[^0-9]/g, "").replace(/^0/, "62")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-800 border border-emerald-200 hover:bg-emerald-100 transition"
                  >
                    <Image
                      src="/logo/Logo-Whatsapp.webp"
                      alt="WA"
                      width={14}
                      height={14}
                      className="h-3.5 w-3.5 object-contain"
                    />
                    <span>Chat WhatsApp</span>
                  </a>
                </div>

                <div className="text-xs sm:text-sm text-stone-800 leading-relaxed">
                  <p className="font-bold text-stone-900 text-sm">
                    {selectedOrder.customer.fullName} ({selectedOrder.customer.phone})
                  </p>
                  <p className="mt-1 text-stone-600">
                    {selectedOrder.customer.fullAddress}
                  </p>
                  <p className="text-stone-600 font-medium">
                    {selectedOrder.customer.subdistrict ? `Kel. ${selectedOrder.customer.subdistrict}, ` : ""}
                    Kec. {selectedOrder.customer.district}, {selectedOrder.customer.city}, {selectedOrder.customer.province} - {selectedOrder.customer.postalCode}
                  </p>
                </div>
              </div>

              {/* Items & Prescription Details */}
              <div className="space-y-3">
                <span className="text-xs font-bold uppercase tracking-wider text-stone-500">
                  Item Kacamata &amp; Resep Lensa ({selectedOrder.items.length})
                </span>

                <div className="space-y-3">
                  {selectedOrder.items.map((item, idx) => (
                    <div
                      key={item.id || idx}
                      className="rounded-2xl border border-stone-200 bg-white p-4 space-y-3 shadow-2xs"
                    >
                      <div className="flex items-start gap-3">
                        <div className="relative h-14 w-14 shrink-0 rounded-xl bg-stone-100 border border-stone-200 overflow-hidden">
                          <Image
                            src={item.productImage || "/logo.webp"}
                            alt={item.productName}
                            fill
                            className="object-contain p-1"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="text-sm font-bold text-stone-900 line-clamp-1">
                            {item.productName}
                          </h4>
                          <p className="text-xs text-stone-500">
                            Warna: <span className="font-semibold text-stone-700">{item.variantColor}</span> ({item.variantSku})
                          </p>
                          <div className="mt-1 inline-flex items-center gap-1 rounded-md bg-stone-100 px-2 py-0.5 text-[11px] font-bold text-stone-800">
                            {item.lensOptionName}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-xs text-stone-500">Qty: {item.quantity}x</div>
                          <div className="text-sm font-black text-[#104735]">
                            Rp {item.totalPrice.toLocaleString("id-ID")}
                          </div>
                        </div>
                      </div>

                      {/* Prescription details display */}
                      {item.prescriptionType === "manual" && item.manualPrescription && (
                        <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-3 text-xs">
                          <div className="font-bold text-emerald-900 mb-1.5 flex items-center gap-1">
                            <FileText className="h-3.5 w-3.5" />
                            Data Resep Manual:
                          </div>
                          <div className="grid grid-cols-2 gap-2 font-mono text-[11px] text-stone-700">
                            <div className="bg-white p-2 rounded-lg border border-emerald-100">
                              <span className="font-bold text-emerald-800 block">Kanan (R / OD):</span>
                              <span>Sph: {item.manualPrescription.odSph || "0.00"}</span> |{" "}
                              <span>Cyl: {item.manualPrescription.odCyl || "-"}</span> |{" "}
                              <span>Axis: {item.manualPrescription.odAxis || "-"}°</span>
                            </div>
                            <div className="bg-white p-2 rounded-lg border border-emerald-100">
                              <span className="font-bold text-emerald-800 block">Kiri (L / OS):</span>
                              <span>Sph: {item.manualPrescription.osSph || "0.00"}</span> |{" "}
                              <span>Cyl: {item.manualPrescription.osCyl || "-"}</span> |{" "}
                              <span>Axis: {item.manualPrescription.osAxis || "-"}°</span>
                            </div>
                          </div>
                          {item.manualPrescription.pd && (
                            <div className="mt-1.5 text-stone-600 font-medium">
                              Pupil Distance (PD): <strong>{item.manualPrescription.pd} mm</strong>
                            </div>
                          )}
                        </div>
                      )}

                      {item.prescriptionType === "upload" && item.prescriptionFile && (
                        <div className="rounded-xl border border-stone-200 bg-stone-50/70 p-3 text-xs">
                          <div className="font-bold text-stone-900 mb-1 flex items-center justify-between">
                            <span className="flex items-center gap-1">
                              <FileText className="h-3.5 w-3.5 text-[#104735]" />
                              Foto Resep Dokter Diunggah:
                            </span>
                            <a
                              href={item.prescriptionFile.fileUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[#104735] hover:underline inline-flex items-center gap-1 font-bold"
                            >
                              <span>Buka Gambar Asli</span>
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          </div>
                          <div className="relative h-40 w-full rounded-lg overflow-hidden border border-stone-200 bg-white">
                            <Image
                              src={item.prescriptionFile.fileUrl}
                              alt="Resep Medis"
                              fill
                              className="object-contain"
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Order Cost Breakdown */}
              <div className="rounded-2xl border border-stone-200 bg-stone-50/80 p-4 space-y-2 text-xs sm:text-sm">
                <div className="flex justify-between text-stone-600">
                  <span>Subtotal Produk &amp; Lensa:</span>
                  <span className="font-semibold text-stone-800">
                    Rp {selectedOrder.subtotal.toLocaleString("id-ID")}
                  </span>
                </div>
                <div className="flex justify-between text-stone-600">
                  <span>Ongkos Kirim ({selectedOrder.courierName}):</span>
                  <span className="font-semibold text-stone-800">
                    {selectedOrder.shippingCost === 0 ? "GRATIS" : `Rp ${selectedOrder.shippingCost.toLocaleString("id-ID")}`}
                  </span>
                </div>
                {selectedOrder.discount > 0 && (
                  <div className="flex justify-between text-emerald-700 font-semibold">
                    <span>Diskon Voucher:</span>
                    <span>- Rp {selectedOrder.discount.toLocaleString("id-ID")}</span>
                  </div>
                )}
                <div className="pt-2 border-t border-stone-200 flex justify-between items-center text-sm sm:text-base font-black text-stone-900">
                  <span>Total Tagihan:</span>
                  <span className="text-[#104735]">
                    Rp {selectedOrder.grandTotal.toLocaleString("id-ID")}
                  </span>
                </div>
              </div>

              {/* Payment Proof Image */}
              {selectedOrder.paymentProofUrl && (
                <div className="rounded-2xl border border-stone-200 bg-stone-50/80 p-4 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-stone-800">Bukti Transfer / Pembayaran:</span>
                    <a
                      href={selectedOrder.paymentProofUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#104735] font-bold hover:underline inline-flex items-center gap-1"
                    >
                      <span>Buka Gambar Asli</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                  <div className="relative h-48 w-full rounded-xl overflow-hidden border border-stone-200 bg-white">
                    <Image
                      src={selectedOrder.paymentProofUrl}
                      alt="Bukti Transfer Pembayaran"
                      fill
                      className="object-contain p-1"
                    />
                  </div>
                </div>
              )}

              {/* Admin Notes */}
              {selectedOrder.adminNotes && (
                <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-xs text-amber-900">
                  <span className="font-bold block mb-0.5">Catatan Admin CS:</span>
                  <p>{selectedOrder.adminNotes}</p>
                </div>
              )}
            </div>

            {/* Modal Footer Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-stone-200 p-4 sm:px-6 bg-stone-50">
              <div className="flex items-center gap-2">
                {selectedOrder.orderStatus !== "CANCELLED" && (
                  <button
                    type="button"
                    onClick={() => {
                      const ord = selectedOrder;
                      setSelectedOrder(null);
                      setOrderToCancel(ord);
                      setCancelReason("");
                    }}
                    className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100 transition cursor-pointer"
                  >
                    Batalkan
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                {selectedOrder.orderStatus === "WAITING_PAYMENT" && (
                  <button
                    type="button"
                    onClick={() => {
                      const ord = selectedOrder;
                      setSelectedOrder(null);
                      setOrderToVerify(ord);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-[#104735] px-4 py-2.5 text-xs font-bold text-white hover:opacity-90 transition shadow-xs cursor-pointer active:scale-95"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    <span>ACC Pembayaran Sekarang</span>
                  </button>
                )}

                {(selectedOrder.orderStatus === "PROCESSING" ||
                  selectedOrder.orderStatus === "PAID") && (
                  <>
                    <button
                      type="button"
                      onClick={() => handleContactLab(selectedOrder)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 px-3.5 py-2.5 text-xs font-bold text-emerald-800 hover:bg-emerald-100 transition shadow-2xs cursor-pointer active:scale-95"
                    >
                      <MessageSquare className="h-4 w-4 text-emerald-700" />
                      <span>Tanya Lab Lensa (WA)</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleOpenShipModal(selectedOrder)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#104735] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#0E3D2E] transition shadow-xs cursor-pointer active:scale-95"
                    >
                      <Truck className="h-4 w-4" />
                      <span>Input Resi &amp; Kirim</span>
                    </button>
                  </>
                )}

                <button
                  type="button"
                  onClick={() => setSelectedOrder(null)}
                  className="rounded-xl border border-stone-300 bg-white px-4 py-2 text-xs font-bold text-stone-700 hover:bg-stone-100 transition cursor-pointer"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        </div>
        </ModalPortal>
      )}

      {/* ═══ SHIP MODAL (INPUT RESI) ═══ */}
      {orderToShip && (
        <ModalPortal>
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs overflow-y-auto animate-in fade-in duration-200">
            <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl border border-stone-200 space-y-4 animate-in zoom-in-95 duration-200 my-auto">
              <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                <h3 className="text-base font-bold text-stone-900 flex items-center gap-2">
                  <Truck className="h-5 w-5 text-[#104735]" />
                  Input Pengiriman &amp; Resi Kurir
                </h3>
                <button
                  type="button"
                  onClick={() => setOrderToShip(null)}
                  className="text-stone-400 hover:text-stone-700 cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <p className="text-xs text-stone-600">
                Masukkan nomor resi pengiriman untuk pesanan <strong>{orderToShip.orderCode}</strong> atas nama <strong>{orderToShip.customer.fullName}</strong>.
              </p>

              <div className="space-y-3 text-xs">
                <div>
                  <label className="font-bold text-stone-700 block mb-1">
                    Nama Kurir Ekspedisi:
                  </label>
                  <select
                    value={shipCourier}
                    onChange={(e) => setShipCourier(e.target.value)}
                    className="w-full rounded-xl border border-stone-300 p-2.5 font-medium text-stone-800 bg-white focus:border-[#104735]"
                  >
                    <option value="JNE Express">JNE Express</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-stone-700 block mb-1">
                    Nomor Resi Pengiriman (Tracking Number): *
                  </label>
                  <input
                    type="text"
                    value={shipTrackingNumber}
                    onChange={(e) => setShipTrackingNumber(e.target.value)}
                    placeholder="Contoh: JT8392019302"
                    className="w-full rounded-xl border border-stone-300 p-2.5 font-mono font-bold text-stone-900 focus:border-[#104735]"
                  />
                </div>

                <div>
                  <label className="font-bold text-stone-700 block mb-1">
                    Catatan Pengiriman (Opsional):
                  </label>
                  <textarea
                    value={shipNotes}
                    onChange={(e) => setShipNotes(e.target.value)}
                    placeholder="Contoh: Paket dipacking bubble wrap 3 lapis + hardcase optik."
                    rows={2}
                    className="w-full rounded-xl border border-stone-300 p-2 text-stone-800 focus:border-[#104735]"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-stone-100">
                <button
                  type="button"
                  onClick={() => setOrderToShip(null)}
                  className="rounded-xl border border-stone-200 px-3.5 py-2 text-xs font-bold text-stone-600 hover:bg-stone-50 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleConfirmShipOrder}
                  disabled={actionLoading}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#104735] px-4 py-2 text-xs font-bold text-white hover:bg-[#0E3D2E] transition cursor-pointer active:scale-95 shadow-xs"
                >
                  {actionLoading ? (
                    <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Send className="h-3.5 w-3.5" />
                  )}
                  <span>Simpan &amp; Kabari via WA</span>
                </button>
              </div>
            </div>
          </div>
        </ModalPortal>
      )}

      {/* ═══ CANCEL MODAL ═══ */}
      {orderToCancel && (
        <ModalPortal>
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs overflow-y-auto animate-in fade-in duration-200">
            <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl border border-stone-200 space-y-4 animate-in zoom-in-95 duration-200 my-auto">
              <h3 className="text-base font-bold text-rose-800 flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-rose-600" />
                Batalkan Pesanan {orderToCancel.orderCode}?
              </h3>
              <p className="text-xs text-stone-600">
                Pesanan yang dibatalkan tidak dapat diaktifkan kembali. Berikan alasan pembatalan:
              </p>
              <textarea
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                placeholder="Contoh: Pembeli meminta batal / batas waktu pembayaran habis."
                rows={3}
                className="w-full rounded-xl border border-stone-300 p-2.5 text-xs text-stone-800 focus:border-rose-500"
              />
              <div className="flex items-center justify-end gap-2 pt-2 border-t border-stone-100">
                <button
                  type="button"
                  onClick={() => setOrderToCancel(null)}
                  className="rounded-xl border border-stone-200 px-3.5 py-2 text-xs font-bold text-stone-600 hover:bg-stone-50 cursor-pointer"
                >
                  Kembali
                </button>
                <button
                  type="button"
                  onClick={handleConfirmCancelOrder}
                  disabled={actionLoading}
                  className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-700 transition cursor-pointer active:scale-95"
                >
                  Ya, Batalkan Pesanan
                </button>
              </div>
            </div>
          </div>
        </ModalPortal>
      )}
    </div>
  );
}
