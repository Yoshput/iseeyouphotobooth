"use client";

import React from "react";
import Image from "next/image";
import { X, Glasses } from "lucide-react";
import { CartItem } from "@/lib/marketplace/types";

interface OrderDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  subtotal: number;
  promoDiscount: number;
  shippingFee: number;
  totalHemat: number;
  grandTotal: number;
  appliedVoucherCode?: string;
  itemRxConfig?: Record<string, any>;
}

export default function OrderDetailModal({
  isOpen,
  onClose,
  items,
  subtotal,
  promoDiscount,
  shippingFee,
  totalHemat,
  grandTotal,
  appliedVoucherCode,
  itemRxConfig = {},
}: OrderDetailModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        className="relative w-full max-w-lg max-h-[92vh] flex flex-col rounded-3xl bg-white shadow-2xl border border-stone-200 overflow-hidden"
        role="dialog"
        aria-modal="true"
      >
        {/* Header matching Screenshot 5 */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-stone-100">
          <div>
            <h3 className="text-lg font-bold text-stone-900">Detail Pesanan</h3>
            <p className="text-xs text-stone-500 mt-0.5">
              Periksa kembali frame, lensa, dan resep Anda sebelum membuat pesanan.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* Items breakdown */}
          <div className="space-y-4">
            {items.map((item) => {
              const rx = itemRxConfig[item.variantId];
              const itemTotal = (item.price + (item.lensPrice || 0)) * item.quantity;

              return (
                <div
                  key={item.variantId}
                  className="rounded-2xl border border-stone-150 bg-stone-50/60 p-4 space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="relative h-14 w-14 rounded-xl overflow-hidden bg-white border border-stone-200 shrink-0">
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
                        <h4 className="text-sm font-bold text-stone-900">{item.productName}</h4>
                        <p className="text-xs text-stone-500">Jumlah: {item.quantity}</p>
                        <p className="text-[11px] text-stone-500">Warna: {item.variantColor}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-stone-900">
                        Rp {itemTotal.toLocaleString("id-ID")}
                      </p>
                    </div>
                  </div>

                  <div className="border-t border-stone-200/60 pt-2 space-y-1 text-xs text-stone-600">
                    <div className="flex justify-between">
                      <span>SKU Frame</span>
                      <span className="font-mono font-medium text-stone-800">{item.variantSku || item.variantId.slice(0, 16)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Harga Frame</span>
                      <span className="font-medium text-stone-800">Rp {(item.price * item.quantity).toLocaleString("id-ID")}</span>
                    </div>
                    {(item.lensOptionName || rx?.lensOptionId) && (
                      <div className="flex justify-between">
                        <span>Paket Lensa: {item.lensOptionName || "Lensa Resep Standar"}</span>
                        <span className="font-medium text-stone-800">+Rp {((item.lensPrice || 0) * item.quantity).toLocaleString("id-ID")}</span>
                      </div>
                    )}
                    {rx?.prescriptionType === "manual" && rx.manualPrescription && (
                      <div className="mt-1 rounded-lg bg-white p-2 text-[11px] font-mono border border-stone-200">
                        <p className="font-bold text-stone-700">Ukuran Resep:</p>
                        <p>OD (Kanan): SPH {rx.manualPrescription.odSph || "0"} | CYL {rx.manualPrescription.odCyl || "0"} | AXIS {rx.manualPrescription.odAxis || "-"}</p>
                        <p>OS (Kiri): SPH {rx.manualPrescription.osSph || "0"} | CYL {rx.manualPrescription.osCyl || "0"} | AXIS {rx.manualPrescription.osAxis || "-"}</p>
                        {rx.manualPrescription.pd && <p>PD: {rx.manualPrescription.pd} mm</p>}
                      </div>
                    )}
                    {rx?.prescriptionType === "upload" && (
                      <div className="mt-1 rounded-lg bg-emerald-50 p-2 text-[11px] text-emerald-800 border border-emerald-200">
                        <span>Resep via Foto Terlampir ✓</span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Pricing Calculation Summary matching Screenshot 5 */}
          <div className="border-t border-stone-200 pt-4 space-y-2 text-xs sm:text-sm">
            <div className="flex justify-between text-stone-700">
              <span>Harga awal</span>
              <span>Rp {subtotal.toLocaleString("id-ID")}</span>
            </div>

            {promoDiscount > 0 && (
              <div className="flex justify-between font-medium text-emerald-600">
                <span>Diskon promo {appliedVoucherCode ? `(${appliedVoucherCode})` : ""}</span>
                <span>-Rp {promoDiscount.toLocaleString("id-ID")}</span>
              </div>
            )}

            <div className="flex justify-between text-stone-700">
              <span>Ongkos kirim</span>
              <span>{shippingFee === 0 ? "GRATIS" : `Rp ${shippingFee.toLocaleString("id-ID")}`}</span>
            </div>

            {totalHemat > 0 && (
              <div className="flex justify-between font-semibold text-emerald-600 border-t border-dashed border-stone-200 pt-2">
                <span>Total hemat</span>
                <span>-Rp {totalHemat.toLocaleString("id-ID")}</span>
              </div>
            )}

            <div className="flex justify-between items-baseline border-t border-stone-200 pt-3">
              <div>
                <span className="text-sm font-bold text-stone-900 block">Harga final</span>
                <span className="text-[11px] text-stone-500">Yang Anda bayar</span>
              </div>
              <div className="text-right">
                {promoDiscount > 0 && (
                  <span className="text-xs text-stone-400 line-through block">
                    Rp {(subtotal + shippingFee).toLocaleString("id-ID")}
                  </span>
                )}
                <span className="text-base sm:text-lg font-black text-stone-900">
                  Rp {grandTotal.toLocaleString("id-ID")}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-stone-100 bg-stone-50">
          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-xl bg-black hover:bg-stone-800 text-white py-3 text-xs sm:text-sm font-bold shadow-md transition-all active:scale-[0.99] cursor-pointer"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
