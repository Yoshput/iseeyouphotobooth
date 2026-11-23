"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  X,
  Trash2,
  ShoppingBag,
  ArrowRight,
  ShieldCheck,
  Truck,
  Tag,
  Glasses,
  Search,
} from "lucide-react";
import { useMarketplaceCart } from "@/hooks/useMarketplaceCart";

export default function MarketplaceCartDrawer() {
  const { items, isOpen, closeCart, updateQuantity, removeItem, clearCart, totalItems, subtotal } =
    useMarketplaceCart();
  const drawerRef = useRef<HTMLDivElement>(null);
  const [cartVoucher, setCartVoucher] = useState("");
  const [voucherApplied, setVoucherApplied] = useState(false);

  // Close on Escape key
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeCart();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, closeCart]);

  // Prevent background body scroll when open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  const FREE_SHIPPING_THRESHOLD = 500000;
  const progressPercent = Math.min(100, Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100));
  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);

  return (
    <div
      className={`fixed inset-0 z-[9999] overflow-hidden transition-all duration-300 ${
        isOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
      }`}
      aria-hidden={!isOpen}
    >
      {/* Backdrop with ultra-smooth blur */}
      <div
        onClick={closeCart}
        className={`fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity duration-300 ease-out ${
          isOpen ? "opacity-100" : "opacity-0"
        }`}
        aria-hidden="true"
      />

      {/* Slide-over panel */}
      <div className="fixed inset-y-0 right-0 flex max-w-full pl-6 sm:pl-16">
        <div
          ref={drawerRef}
          className={`w-screen max-w-md transform bg-white shadow-2xl transition-transform duration-300 ease-out flex flex-col h-full border-l border-isy-line overscroll-contain ${
            isOpen ? "translate-x-0" : "translate-x-full"
          }`}
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-isy-line px-5 py-4 sm:px-6 bg-[#FAF7F0]/60">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-isy-mist text-isy-emerald border border-isy-line/60">
                <ShoppingBag className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-sm sm:text-base font-bold text-isy-emerald leading-tight">
                  Keranjang Belanja
                </h2>
                <p className="text-[11px] text-isy-text-secondary">
                  {totalItems} item dipilih
                </p>
              </div>
            </div>

            <button
              onClick={closeCart}
              className="rounded-lg p-2 text-isy-text-secondary hover:bg-isy-mist hover:text-isy-emerald transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center touch-manipulation cursor-pointer"
              aria-label="Tutup keranjang"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Free Shipping Progress Bar */}
          <div className="bg-[#FAF7F0] border-b border-isy-line/60 px-5 py-3">
            <div className="flex items-center justify-between text-[11px] mb-1.5 font-bold">
              <span className="flex items-center gap-1.5 text-isy-emerald">
                <Truck className="h-3.5 w-3.5 text-isy-green-bright" />
                {remainingForFreeShipping === 0 ? (
                  <span className="text-isy-green-bright font-extrabold">Selamat! Anda Mendapatkan Gratis Ongkir!</span>
                ) : (
                  <span>Tambah Rp {remainingForFreeShipping.toLocaleString("id-ID")} lagi untuk Gratis Ongkir</span>
                )}
              </span>
              <span className="text-stone-500 font-mono text-[10px]">{progressPercent}%</span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-isy-line/70">
              <div
                className="h-full bg-gradient-to-r from-isy-emerald via-isy-green-bright to-emerald-400 transition-all duration-300 rounded-full"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          {/* Items List */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-3.5 admin-scrollbar">
            {items.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center py-10 px-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-isy-mist text-isy-emerald mb-3 border border-isy-line/60">
                  <ShoppingBag className="h-8 w-8 text-isy-text-secondary/60" />
                </div>
                <h3 className="text-base font-bold text-isy-ink mb-1">
                  Keranjang Masih Kosong
                </h3>
                <p className="text-xs text-isy-text-secondary max-w-[260px] mb-6">
                  Jelajahi koleksi kacamata trendi kami dan tambahkan frame favorit Anda tanpa ribet.
                </p>
                <Link
                  href="/marketplace/katalog"
                  onClick={closeCart}
                  className="rounded-xl bg-isy-emerald px-6 py-2.5 text-xs font-bold text-white hover:bg-isy-emerald-hover transition-all active:scale-95 shadow-sm inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <span>Jelajahi Katalog Frame</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>

                <div className="mt-8 pt-6 border-t border-isy-line/60 w-full max-w-xs grid grid-cols-2 gap-2 text-left">
                  <Link
                    href="/marketplace/request-frame"
                    onClick={closeCart}
                    className="p-2.5 rounded-xl border border-isy-line bg-stone-50 hover:bg-white hover:border-isy-emerald/30 transition-all text-xs"
                  >
                    <span className="block font-bold text-isy-emerald">Request Frame</span>
                    <span className="text-[10px] text-stone-500">Cari model khusus</span>
                  </Link>
                  <Link
                    href="/marketplace/lacak"
                    onClick={closeCart}
                    className="p-2.5 rounded-xl border border-isy-line bg-stone-50 hover:bg-white hover:border-isy-emerald/30 transition-all text-xs"
                  >
                    <span className="block font-bold text-isy-emerald">Lacak Pesanan</span>
                    <span className="text-[10px] text-stone-500">Status pesanan</span>
                  </Link>
                </div>
              </div>
            ) : (
              items.map((item) => {
                const itemTotal = (item.price + (item.lensPrice || 0)) * item.quantity;
                const isSingleQty = item.quantity <= 1;

                return (
                  <div
                    key={item.id}
                    className="flex gap-3.5 rounded-2xl border border-isy-line bg-white p-3.5 shadow-2xs transition-all hover:border-isy-emerald/30"
                  >
                    {/* Thumbnail */}
                    <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-[#FAF7F0] border border-isy-line/60">
                      <Image
                        src={item.productImage || "/placeholder-glasses.png"}
                        alt={item.productName}
                        fill
                        className="object-contain p-1.5"
                      />
                    </div>

                    {/* Details */}
                    <div className="flex flex-1 flex-col justify-between min-w-0">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="text-xs font-bold text-isy-ink truncate">
                            {item.productName}
                          </h4>
                          <button
                            type="button"
                            onClick={() => removeItem(item.id)}
                            className="text-stone-400 hover:text-red-500 transition-colors p-1"
                            title="Hapus item"
                            aria-label={`Hapus ${item.productName}`}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        {/* Variant and Lens Summary */}
                        <div className="mt-0.5 space-y-0.5 text-[11px] text-isy-text-secondary">
                          <p className="flex items-center gap-1.5">
                            <span className="font-medium">Warna:</span>
                            <span className="font-semibold text-isy-ink">{item.variantColor}</span>
                          </p>
                          {item.lensOptionName && item.lensOptionName !== "Frame Saja" && (
                            <p className="flex items-center gap-1 text-[10px] text-emerald-800 font-medium bg-emerald-50 rounded px-1.5 py-0.5 w-fit">
                              + {item.lensOptionName}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Quantity Stepper & Price */}
                      <div className="mt-2.5 flex items-center justify-between">
                        <div className="flex items-center rounded-lg border border-isy-line bg-[#FAF7F0] overflow-hidden">
                          <button
                            type="button"
                            onClick={() =>
                              isSingleQty ? removeItem(item.id) : updateQuantity(item.id, -1)
                            }
                            className={`flex h-7 w-7 items-center justify-center text-xs font-bold transition-colors ${
                              isSingleQty
                                ? "text-red-500 hover:bg-red-50"
                                : "text-isy-ink hover:bg-white"
                            }`}
                            aria-label={isSingleQty ? "Hapus item" : "Kurangi kuantiti"}
                          >
                            {isSingleQty ? <Trash2 className="h-3 w-3" /> : "-"}
                          </button>
                          <span className="w-7 text-center text-xs font-bold text-isy-emerald">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, 1)}
                            className="flex h-7 w-7 items-center justify-center text-xs font-bold text-isy-ink hover:bg-white transition-colors"
                            aria-label="Tambah kuantiti"
                          >
                            +
                          </button>
                        </div>

                        <span className="text-xs sm:text-sm font-extrabold text-isy-emerald">
                          Rp {itemTotal.toLocaleString("id-ID")}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Footer Checkout Summary */}
          {items.length > 0 && (
            <div className="border-t border-isy-line bg-[#FAF7F0] p-4 sm:p-6 space-y-3">
              <div className="space-y-1.5 text-xs text-isy-text-secondary">
                {/* Optional Voucher Box */}
                <div className="rounded-xl border border-dashed border-isy-line bg-white p-2.5 space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] font-bold text-stone-700">
                    <span className="flex items-center gap-1.5">
                      <Tag className="h-3.5 w-3.5 text-isy-emerald" />
                      <span>Kode Voucher Promo</span>
                    </span>
                    <span className="text-stone-400 font-normal text-[10px]">(Opsional)</span>
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Masukkan kode voucher..."
                      value={cartVoucher}
                      onChange={(e) => {
                        setCartVoucher(e.target.value.toUpperCase());
                        setVoucherApplied(false);
                      }}
                      className="w-full rounded-lg border border-isy-line bg-stone-50 px-2.5 py-1.5 text-xs font-mono uppercase text-isy-ink focus:border-isy-emerald focus:bg-white focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (cartVoucher.trim()) {
                          setVoucherApplied(true);
                        }
                      }}
                      className="rounded-lg bg-stone-900 hover:bg-stone-800 px-3 py-1.5 text-xs font-bold text-white transition-colors shrink-0 cursor-pointer"
                    >
                      Terapkan
                    </button>
                  </div>
                  {voucherApplied && cartVoucher.trim() && (
                    <p className="text-[10px] text-emerald-700 font-semibold flex items-center gap-1">
                      <span>✓ Voucher {cartVoucher} akan diverifikasi saat checkout</span>
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between pt-1">
                  <span>Subtotal Produk</span>
                  <span className="font-bold text-isy-ink">
                    Rp {subtotal.toLocaleString("id-ID")}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[11px]">
                  <span>Estimasi Ongkos Kirim</span>
                  <span className="text-emerald-700 font-semibold">
                    {subtotal >= FREE_SHIPPING_THRESHOLD ? "GRATIS" : "Dihitung saat checkout"}
                  </span>
                </div>
              </div>

              <div className="flex items-baseline justify-between border-t border-isy-line/80 pt-2.5">
                <span className="text-xs font-bold text-isy-ink uppercase tracking-wider">
                  Total Estimasi
                </span>
                <span className="text-base sm:text-lg font-black text-isy-emerald">
                  Rp {subtotal.toLocaleString("id-ID")}
                </span>
              </div>

              {/* Checkout Action */}
              <div className="space-y-2 pt-1">
                <Link
                  href="/marketplace/checkout"
                  onClick={closeCart}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-isy-emerald py-3 px-4 text-xs sm:text-sm font-bold text-white shadow-md hover:bg-isy-emerald-hover active:scale-98 transition-all touch-manipulation cursor-pointer"
                >
                  <span>Lanjut ke Checkout</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>

                <div className="flex items-center justify-center gap-1.5 text-[10.5px] text-stone-500 pt-1">
                  <ShieldCheck className="h-3.5 w-3.5 text-isy-green-bright" />
                  <span>Guest Checkout Aman • Verifikasi QRIS Statis &amp; Transfer BCA</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
