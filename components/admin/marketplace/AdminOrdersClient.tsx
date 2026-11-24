"use client";

import { useState, useEffect, useMemo } from "react";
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
} from "lucide-react";
import { MarketplaceOrder, OrderStatus } from "@/lib/marketplace/types";

interface AdminOrdersClientProps {
  initialOrders?: MarketplaceOrder[];
}

export default function AdminOrdersClient({
  initialOrders = [],
}: AdminOrdersClientProps) {
  const [orders, setOrders] = useState<MarketplaceOrder[]>(initialOrders);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<string>("ALL");
  const [selectedOrder, setSelectedOrder] = useState<MarketplaceOrder | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  // Ship modal state
  const [showShipModal, setShowShipModal] = useState(false);
  const [shipCourier, setShipCourier] = useState("J&T Express");
  const [shipTrackingNumber, setShipTrackingNumber] = useState("");
  const [shipNotes, setShipNotes] = useState("");

  // Cancel modal state
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelReason, setCancelReason] = useState("");

  // Counts state
  const [counts, setCounts] = useState({
    all: 0,
    waitingPayment: 0,
    processingLens: 0,
    shipped: 0,
    completed: 0,
    cancelled: 0,
  });

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/marketplace/orders?status=${activeTab}`);
      const data = await res.json();
      if (data.success) {
        setOrders(data.orders);
        if (data.counts) setCounts(data.counts);
      }
    } catch (err) {
      console.error("Gagal memuat pesanan:", err);
      showToast("Gagal menyinkronkan data pesanan.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [activeTab]);

  const copyToClipboard = (text: string, code: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
    showToast(`Disalin: ${text}`);
  };

  // Filter orders by search query
  const filteredOrders = useMemo(() => {
    if (!searchQuery.trim()) return orders;
    const q = searchQuery.toLowerCase().trim();
    return orders.filter((o) => {
      const matchCode = o.orderCode.toLowerCase().includes(q);
      const matchName = o.customer.fullName.toLowerCase().includes(q);
      const matchPhone = o.customer.phone.includes(q);
      const matchCity = o.customer.city?.toLowerCase().includes(q) || false;
      const matchProduct = o.items.some((i) =>
        i.productName.toLowerCase().includes(q)
      );
      return matchCode || matchName || matchPhone || matchCity || matchProduct;
    });
  }, [orders, searchQuery]);

  // Handle 1-Click ACC Pembayaran
  const handleVerifyPayment = async (order: MarketplaceOrder) => {
    if (!confirm(`ACC & Verifikasi pembayaran pesanan ${order.orderCode} (${order.customer.fullName}) senilai Rp ${order.grandTotal.toLocaleString("id-ID")}?`)) {
      return;
    }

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
        // Update in state
        setOrders((prev) =>
          prev.map((o) => (o.id === order.id ? data.order : o))
        );
        if (selectedOrder?.id === order.id) {
          setSelectedOrder(data.order);
        }

        // Generate WA message link
        const cleanPhone = order.customer.phone.replace(/[^0-9]/g, "").replace(/^0/, "62");
        const msg = encodeURIComponent(
          `Halo Kak *${order.customer.fullName}*,\n\nTerima kasih atas konfirmasinya! Pembayaran untuk pesanan kacamata *${order.orderCode}* sebesar *Rp ${order.grandTotal.toLocaleString("id-ID")}* telah berhasil diverifikasi oleh CS Resmi Optik I See You. ✅\n\nSaat ini frame kacamata dan paket lensa resep pilihan kakak sedang dalam proses antrean pengerjaan di lab faset CNC presisi Optik I See You. Kami akan segera menginfokan kembali nomor resi pengiriman setelah paket diserahkan ke kurir.\n\nLacak status pesanan: https://optikiseeyou.com/marketplace/lacak?code=${order.orderCode}&token=${order.trackingToken}\n\nSalam hangat,\n*Tim CS Optik I See You*`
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

  // Handle Input Resi & Kirim Pesanan
  const handleShipOrder = async () => {
    if (!selectedOrder) return;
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
          orderId: selectedOrder.id,
          action: "ship",
          courierName: shipCourier,
          trackingNumber: shipTrackingNumber.trim(),
          notes: shipNotes.trim(),
        }),
      });

      const data = await res.json();
      if (data.success) {
        showToast(`Pesanan ${selectedOrder.orderCode} berhasil dikirim!`);
        setOrders((prev) =>
          prev.map((o) => (o.id === selectedOrder.id ? data.order : o))
        );
        setSelectedOrder(data.order);
        setShowShipModal(false);

        // Auto open WhatsApp with shipping confirmation
        const cleanPhone = selectedOrder.customer.phone.replace(/[^0-9]/g, "").replace(/^0/, "62");
        const msg = encodeURIComponent(
          `Halo Kak *${selectedOrder.customer.fullName}*,\n\nKabar gembira! Pesanan kacamata *${selectedOrder.orderCode}* telah selesai dikerjakan di lab lensa dan sudah dikirim melalui kurir *${shipCourier}* dengan No. Resi:\n\n👉 *${shipTrackingNumber.trim()}*\n\nKakak dapat melacak posisi pesanan secara berkala melalui tautan resmi ini:\nhttps://optikiseeyou.com/marketplace/lacak?code=${selectedOrder.orderCode}&token=${selectedOrder.trackingToken}\n\nTerima kasih telah mempercayakan penglihatan Anda bersama *Optik I See You*! ✨`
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

  // Handle Cancel Order
  const handleCancelOrder = async () => {
    if (!selectedOrder) return;
    setActionLoading(true);
    try {
      const res = await fetch("/api/admin/marketplace/orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: selectedOrder.id,
          action: "cancel",
          cancellationReason: cancelReason || "Dibatalkan oleh CS / Pembeli",
        }),
      });

      const data = await res.json();
      if (data.success) {
        showToast(`Pesanan ${selectedOrder.orderCode} telah dibatalkan.`);
        setOrders((prev) =>
          prev.map((o) => (o.id === selectedOrder.id ? data.order : o))
        );
        setSelectedOrder(data.order);
        setShowCancelModal(false);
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
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-900 border border-amber-300">
            <Clock className="h-3.5 w-3.5 text-amber-600 animate-spin" />
            Menunggu Pembayaran / ACC
          </span>
        );
      case "PROCESSING":
      case "PAID":
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-900 border border-emerald-300">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
            Diproses Lab Lensa (Lunas)
          </span>
        );
      case "SHIPPED":
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-100 px-2.5 py-1 text-xs font-bold text-blue-900 border border-blue-300">
            <Truck className="h-3.5 w-3.5 text-blue-600" />
            Dalam Pengiriman Kurir
          </span>
        );
      case "COMPLETED":
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-100 px-2.5 py-1 text-xs font-bold text-teal-900 border border-teal-300">
            <CheckCircle2 className="h-3.5 w-3.5 text-teal-600" />
            Pesanan Selesai
          </span>
        );
      case "CANCELLED":
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-100 px-2.5 py-1 text-xs font-bold text-rose-900 border border-rose-300">
            <AlertCircle className="h-3.5 w-3.5 text-rose-600" />
            Dibatalkan
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-stone-100 px-2.5 py-1 text-xs font-bold text-stone-700">
            {order.orderStatus}
          </span>
        );
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16">
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-xl bg-stone-900 px-4 py-3 text-sm font-semibold text-white shadow-xl animate-in fade-in slide-in-from-bottom-2">
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-stone-200 pb-5">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-stone-900">
              Pesanan &amp; Verifikasi CS
            </h1>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
              <ShieldCheck className="h-3.5 w-3.5" />
              CS WhatsApp Portal
            </span>
          </div>
          <p className="text-xs sm:text-sm text-stone-600 mt-1">
            Pantau pesanan masuk secara aktual, verifikasi &amp; ACC bukti pembayaran pembeli, dan input nomor resi kurir.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={fetchOrders}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-xs font-bold text-stone-700 hover:bg-stone-50 transition shadow-2xs cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>
          <Link
            href="/marketplace/lacak"
            target="_blank"
            className="inline-flex items-center gap-2 rounded-xl bg-[#104735] px-4 py-2 text-xs font-bold text-white hover:bg-[#167B48] transition shadow-xs"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span>Cek Halaman Lacak Publik</span>
          </Link>
        </div>
      </div>

      {/* Tabs Filter */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
        {[
          { id: "ALL", label: "Semua", count: counts.all },
          {
            id: "PENDING_VERIFICATION",
            label: "Perlu ACC / Pembayaran",
            count: counts.waitingPayment,
            urgent: counts.waitingPayment > 0,
          },
          {
            id: "PROCESSING",
            label: "Diproses Lab Lensa",
            count: counts.processingLens,
          },
          { id: "SHIPPED", label: "Dikirim", count: counts.shipped },
          { id: "COMPLETED", label: "Selesai", count: counts.completed },
          { id: "CANCELLED", label: "Dibatalkan", count: counts.cancelled },
        ].map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                isActive
                  ? "bg-[#104735] text-white shadow-xs"
                  : "bg-white text-stone-700 border border-stone-200 hover:bg-stone-50"
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`rounded-full px-1.5 py-0.2 text-[10px] font-extrabold ${
                  isActive
                    ? "bg-white/25 text-white"
                    : tab.urgent
                    ? "bg-amber-100 text-amber-900 border border-amber-300 animate-pulse"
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
          placeholder="Cari berdasarkan Kode Pesanan (e.g. ISY-261124), Nama Pembeli, No. WhatsApp, atau Nama Frame..."
          className="w-full rounded-xl border border-stone-200 bg-white py-2.5 pl-10 pr-4 text-xs sm:text-sm text-stone-900 placeholder:text-stone-400 focus:border-[#104735] focus:outline-hidden focus:ring-1 focus:ring-[#104735] shadow-2xs"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery("")}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 text-xs"
          >
            Reset
          </button>
        )}
      </div>

      {/* Orders List / Table */}
      {loading ? (
        <div className="flex flex-col items-center justify-center p-12 bg-white rounded-2xl border border-stone-200 text-center">
          <RefreshCw className="h-7 w-7 text-[#104735] animate-spin mb-3" />
          <p className="text-sm font-bold text-stone-700">Memuat data pesanan...</p>
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-12 bg-white rounded-2xl border border-stone-200 text-center">
          <Package className="h-10 w-10 text-stone-300 mb-3" />
          <p className="text-base font-bold text-stone-800">Tidak ada pesanan ditemukan</p>
          <p className="text-xs text-stone-500 mt-1 max-w-sm">
            {searchQuery
              ? `Tidak ada pesanan yang cocok dengan kata kunci "${searchQuery}".`
              : "Belum ada pesanan dengan filter status yang dipilih."}
          </p>
        </div>
      ) : (
        <div className="space-y-3.5">
          {filteredOrders.map((order) => {
            const isWaitingPayment = order.orderStatus === "WAITING_PAYMENT";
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
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  {/* Left Column: Order Code, Date & Customer */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <span className="font-mono text-sm sm:text-base font-extrabold text-[#104735] tracking-tight">
                        {order.orderCode}
                      </span>
                      <button
                        type="button"
                        onClick={() => copyToClipboard(order.orderCode, order.orderCode)}
                        className="text-stone-400 hover:text-stone-700 transition"
                        title="Salin Kode Pesanan"
                      >
                        {copiedCode === order.orderCode ? (
                          <Check className="h-3.5 w-3.5 text-emerald-600" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                      </button>
                      {getStatusBadge(order)}
                      <span className="text-[11px] text-stone-500 flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {new Date(order.createdAt).toLocaleString("id-ID", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>

                    {/* Customer Info */}
                    <div className="flex items-center gap-3 text-xs sm:text-sm text-stone-700 flex-wrap">
                      <span className="font-bold text-stone-900">{order.customer.fullName}</span>
                      <span className="text-stone-300">•</span>
                      <a
                        href={`https://wa.me/${cleanPhone}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-emerald-700 hover:underline font-semibold"
                        title="Buka WhatsApp Pembeli"
                      >
                        <Image
                          src="/logo/Logo-Whatsapp.webp"
                          alt="WA"
                          width={14}
                          height={14}
                          className="h-3.5 w-3.5 object-contain"
                        />
                        <span>{order.customer.phone}</span>
                      </a>
                      <span className="text-stone-300">•</span>
                      <span className="text-stone-500 text-xs">
                        {order.customer.district}, {order.customer.city}
                      </span>
                    </div>

                    {/* Items Summary preview */}
                    <div className="flex items-center gap-2 pt-1 text-xs text-stone-600">
                      <Package className="h-3.5 w-3.5 text-stone-400 shrink-0" />
                      <span className="line-clamp-1">
                        {order.items.length} item:{" "}
                        <strong className="text-stone-800">{firstItem?.productName}</strong>
                        {firstItem?.variantColor && ` (${firstItem.variantColor})`}
                        {firstItem?.lensOptionName && ` + ${firstItem.lensOptionName}`}
                        {order.items.length > 1 && ` (+${order.items.length - 1} item lainnya)`}
                      </span>
                    </div>
                  </div>

                  {/* Right Column: Pricing & Quick Actions */}
                  <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end justify-between gap-3 pt-3 lg:pt-0 border-t lg:border-t-0 border-stone-100">
                    <div className="text-left sm:text-right">
                      <div className="text-[11px] text-stone-500">
                        Total Tagihan ({order.paymentMethod === "QRIS" ? "QRIS Statis" : "Transfer BCA"}):
                      </div>
                      <div className="text-base sm:text-lg font-black text-[#104735]">
                        Rp {order.grandTotal.toLocaleString("id-ID")}
                      </div>
                      {order.trackingNumber && (
                        <div className="text-[11px] font-mono text-blue-700 font-semibold mt-0.5">
                          Resi: {order.trackingNumber} ({order.courierName})
                        </div>
                      )}
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center gap-2 w-full sm:w-auto">
                      {isWaitingPayment && (
                        <button
                          type="button"
                          onClick={() => handleVerifyPayment(order)}
                          disabled={actionLoading}
                          className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-[#104735] px-3.5 py-2 text-xs font-bold text-white hover:opacity-90 transition shadow-xs cursor-pointer active:scale-95 touch-manipulation"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span>ACC Pembayaran</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => setSelectedOrder(order)}
                        className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 rounded-xl border border-stone-300 bg-stone-50 px-3.5 py-2 text-xs font-bold text-stone-800 hover:bg-stone-100 transition shadow-2xs cursor-pointer active:scale-95 touch-manipulation"
                      >
                        <Eye className="h-3.5 w-3.5 text-stone-500" />
                        <span>Detail Pesanan</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ═══ DETAIL ORDER SLIDE-OVER / MODAL ═══ */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in">
          <div className="relative flex flex-col w-full max-w-2xl max-h-[90vh] bg-white rounded-3xl shadow-2xl border border-stone-200 overflow-hidden">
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
                className="rounded-full p-2 text-stone-400 hover:bg-stone-200 hover:text-stone-700 transition"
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
                        <div className="rounded-xl border border-blue-200 bg-blue-50/50 p-3 text-xs">
                          <div className="font-bold text-blue-900 mb-1 flex items-center justify-between">
                            <span className="flex items-center gap-1">
                              <FileText className="h-3.5 w-3.5" />
                              Foto Resep Dokter Diunggah:
                            </span>
                            <a
                              href={item.prescriptionFile.fileUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-blue-700 hover:underline inline-flex items-center gap-1 font-bold"
                            >
                              <span>Buka Gambar Asli</span>
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          </div>
                          <div className="relative h-40 w-full rounded-lg overflow-hidden border border-blue-200 bg-white">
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

              {/* Admin Notes & Courier Tracking Info */}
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
                    onClick={() => setShowCancelModal(true)}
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
                    onClick={() => handleVerifyPayment(selectedOrder)}
                    disabled={actionLoading}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-[#104735] px-4 py-2.5 text-xs font-bold text-white hover:opacity-90 transition shadow-xs cursor-pointer active:scale-95"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    <span>ACC Pembayaran Sekarang</span>
                  </button>
                )}

                {(selectedOrder.orderStatus === "PROCESSING" ||
                  selectedOrder.orderStatus === "PAID") && (
                  <button
                    type="button"
                    onClick={() => {
                      setShipCourier(selectedOrder.courierName || "J&T Express");
                      setShipTrackingNumber(selectedOrder.trackingNumber || "");
                      setShowShipModal(true);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-blue-700 transition shadow-xs cursor-pointer active:scale-95"
                  >
                    <Truck className="h-4 w-4" />
                    <span>Input Resi &amp; Kirim</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setSelectedOrder(null)}
                  className="rounded-xl border border-stone-300 bg-white px-4 py-2 text-xs font-bold text-stone-700 hover:bg-stone-100 transition"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ═══ SHIP MODAL (INPUT RESI) ═══ */}
      {showShipModal && selectedOrder && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl border border-stone-200 space-y-4">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <h3 className="text-base font-bold text-stone-900 flex items-center gap-2">
                <Truck className="h-5 w-5 text-blue-600" />
                Input Pengiriman &amp; Resi Kurir
              </h3>
              <button
                type="button"
                onClick={() => setShowShipModal(false)}
                className="text-stone-400 hover:text-stone-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="text-xs text-stone-600">
              Masukkan nomor resi pengiriman untuk pesanan <strong>{selectedOrder.orderCode}</strong> atas nama <strong>{selectedOrder.customer.fullName}</strong>.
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
                  <option value="J&T Express">J&amp;T Express</option>
                  <option value="SiCepat Express">SiCepat Express</option>
                  <option value="JNE Express">JNE Express</option>
                  <option value="AnterAja">AnterAja</option>
                  <option value="POS Indonesia">POS Indonesia</option>
                  <option value="Kurir Toko / Ambil di Cabang">Kurir Toko / Ambil di Cabang</option>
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
                onClick={() => setShowShipModal(false)}
                className="rounded-xl border border-stone-200 px-3.5 py-2 text-xs font-bold text-stone-600 hover:bg-stone-50"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleShipOrder}
                disabled={actionLoading}
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700 transition"
              >
                <Send className="h-3.5 w-3.5" />
                <span>Simpan &amp; Kabari via WA</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ═══ CANCEL MODAL ═══ */}
      {showCancelModal && selectedOrder && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl border border-stone-200 space-y-4">
            <h3 className="text-base font-bold text-rose-800 flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-rose-600" />
              Batalkan Pesanan {selectedOrder.orderCode}?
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
                onClick={() => setShowCancelModal(false)}
                className="rounded-xl border border-stone-200 px-3.5 py-2 text-xs font-bold text-stone-600 hover:bg-stone-50"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleCancelOrder}
                disabled={actionLoading}
                className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-700 transition"
              >
                Ya, Batalkan Pesanan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
