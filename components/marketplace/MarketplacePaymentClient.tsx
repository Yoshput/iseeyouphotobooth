"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  CreditCard,
  QrCode,
  Copy,
  Check,
  Upload,
  CheckCircle2,
  AlertCircle,
  MessageCircle,
  ArrowRight,
  ShieldCheck,
  Clock,
  ExternalLink,
} from "lucide-react";
import { MarketplaceOrder, MarketplaceSettings } from "@/lib/marketplace/types";

interface PaymentClientProps {
  order: MarketplaceOrder;
  settings: MarketplaceSettings;
}

export default function MarketplacePaymentClient({
  order,
  settings,
}: PaymentClientProps) {
  const [copiedAccount, setCopiedAccount] = useState(false);
  const [copiedTotal, setCopiedTotal] = useState(false);
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [proofPreview, setProofPreview] = useState<string>("");
  const [isUploading, setIsUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [whatsappUrl, setWhatsappUrl] = useState<string>("");

  const copyAccountNumber = () => {
    navigator.clipboard.writeText(settings.bcaAccountNumber || "0462207903");
    setCopiedAccount(true);
    setTimeout(() => setCopiedAccount(false), 2000);
  };

  const copyGrandTotal = () => {
    navigator.clipboard.writeText(String(order.grandTotal));
    setCopiedTotal(true);
    setTimeout(() => setCopiedTotal(false), 2000);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/") && file.type !== "application/pdf") {
      setErrorMsg("Harap pilih file gambar atau PDF.");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setErrorMsg("Ukuran file maksimal 10MB.");
      return;
    }

    setErrorMsg("");
    setProofFile(file);
    if (file.type.startsWith("image/")) {
      setProofPreview(URL.createObjectURL(file));
    } else {
      setProofPreview("");
    }
  };

  const compressImageToWebP = (file: File): Promise<File> => {
    return new Promise((resolve) => {
      if (!file.type.startsWith("image/")) {
        resolve(file);
        return;
      }
      const img = new window.Image();
      const objectUrl = URL.createObjectURL(file);
      img.onload = () => {
        URL.revokeObjectURL(objectUrl);
        const MAX_DIM = 1000;
        let { width, height } = img;
        if (width > MAX_DIM || height > MAX_DIM) {
          if (width > height) {
            height = Math.round((height * MAX_DIM) / width);
            width = MAX_DIM;
          } else {
            width = Math.round((width * MAX_DIM) / height);
            height = MAX_DIM;
          }
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(file);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        canvas.toBlob(
          (blob) => {
            if (!blob) {
              resolve(file);
              return;
            }
            const baseName = file.name.replace(/\.[^/.]+$/, "");
            resolve(new File([blob], `${baseName}.webp`, { type: "image/webp" }));
          },
          "image/webp",
          0.72
        );
      };
      img.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        resolve(file);
      };
      img.src = objectUrl;
    });
  };

  const handleUploadProof = async () => {
    if (!proofFile) {
      setErrorMsg("Pilih file bukti pembayaran terlebih dahulu.");
      return;
    }

    setIsUploading(true);
    setErrorMsg("");

    try {
      // Compress & convert image to lightweight WebP before upload
      const optimizedFile = await compressImageToWebP(proofFile);

      // 1. Upload file
      const uploadForm = new FormData();
      uploadForm.append("file", optimizedFile);
      uploadForm.append("orderCode", order.orderCode);

      const uploadRes = await fetch("/api/marketplace/upload-payment-proof", {
        method: "POST",
        body: uploadForm,
      });

      const uploadData = await uploadRes.json();
      if (!uploadRes.ok || !uploadData.success) {
        throw new Error(uploadData.error || "Gagal mengunggah bukti pembayaran.");
      }

      // 2. Confirm order payment
      const confirmRes = await fetch("/api/marketplace/confirm-payment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderCode: order.orderCode,
          token: order.trackingToken,
          paymentProofUrl: uploadData.url,
        }),
      });

      const confirmData = await confirmRes.json();
      if (!confirmRes.ok || !confirmData.success) {
        throw new Error(confirmData.error || "Gagal mengonfirmasi pembayaran.");
      }

      setUploadSuccess(true);
      if (confirmData.whatsappUrl) {
        setWhatsappUrl(confirmData.whatsappUrl);
      }
    } catch (err: any) {
      setErrorMsg(err.message || "Terjadi kesalahan saat mengunggah bukti.");
    } finally {
      setIsUploading(false);
    }
  };

  const csPhone = settings.csWhatsappNumber || "628214601328";
  const defaultWaText = encodeURIComponent(
    `Halo CS Optik I See You, saya telah membuat pesanan nomor ${order.orderCode} sebesar Rp ${order.grandTotal.toLocaleString(
      "id-ID"
    )}. Mohon dibantu verifikasi pembayarannya. Terima kasih!`
  );
  const directWaUrl = whatsappUrl || `https://wa.me/${csPhone}?text=${defaultWaText}`;

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-8 sm:py-12">
      {/* Header - Clean Typography, NO Artificial Badge Pills */}
      <div className="rounded-3xl border border-isy-line bg-white p-6 sm:p-10 shadow-sm text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
          <Clock className="h-7 w-7 text-isy-emerald" />
        </div>

        <h1 className="mt-4 text-2xl sm:text-3xl font-black tracking-tight text-isy-ink">
          Instruksi Pembayaran Pesanan
        </h1>

        <p className="mt-2 text-xs sm:text-sm text-isy-text-secondary max-w-md mx-auto leading-relaxed">
          Pesanan kacamata Anda telah dibuat. Selesaikan pembayaran sebelum batas waktu agar pesanan dapat segera diproses di lab CNC Optik I See You.
        </p>

        {/* Order Details Banner */}
        <div className="mt-6 rounded-2xl border border-isy-line bg-stone-50/70 p-4 sm:p-5 text-left">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-isy-line/80 pb-3">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-stone-400">
                Kode Pesanan
              </span>
              <p className="text-lg font-black font-mono text-isy-emerald">
                {order.orderCode}
              </p>
            </div>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-stone-400">
                Nama Pemesan
              </span>
              <p className="text-sm font-bold text-isy-ink">
                {order.customer.fullName} ({order.customer.phone})
              </p>
            </div>
          </div>

          <div className="pt-3 flex items-center justify-between">
            <span className="text-xs font-bold text-stone-600 uppercase tracking-wider">
              Total Tagihan Pembayaran
            </span>
            <div className="flex items-center gap-2">
              <span className="text-xl sm:text-2xl font-black text-isy-ink">
                Rp {order.grandTotal.toLocaleString("id-ID")}
              </span>
              <button
                type="button"
                onClick={copyGrandTotal}
                className="rounded-lg border border-isy-line bg-white p-1.5 text-stone-600 hover:text-isy-emerald transition-colors"
                title="Salin Total Tagihan"
              >
                {copiedTotal ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Payment Methods Instruction */}
        <div className="mt-8 text-left space-y-6">
          {order.paymentMethod === "QRIS" ? (
            <div className="rounded-2xl border border-isy-line bg-white p-6 space-y-4">
              <div className="flex items-center gap-2.5 pb-3 border-b border-isy-line">
                <QrCode className="h-5 w-5 text-isy-emerald" />
                <h2 className="text-base font-bold text-isy-ink">
                  Bayar dengan QRIS Statis Resmi Optik I See You
                </h2>
              </div>

              <div className="flex flex-col md:flex-row items-center gap-6 pt-2">
                {/* QR Code Container */}
                <div className="rounded-2xl border border-isy-line bg-white p-4 shadow-sm flex flex-col items-center shrink-0">
                  <div className="relative w-52 h-52">
                    <Image
                      src={settings.qrisImageUrl || "/marketplace/qris-iseeyou.svg"}
                      alt="QRIS Optik I See You"
                      fill
                      className="object-contain"
                      priority
                    />
                  </div>
                  <span className="text-[11px] font-bold text-stone-700 mt-2">
                    {settings.qrisMerchantName || "OPTIK I SEE YOU"}
                  </span>
                  <span className="text-[10px] text-stone-500">
                    NMID: ID1024351608931
                  </span>
                </div>

                <div className="space-y-3 text-xs text-stone-600 leading-relaxed">
                  <p className="font-bold text-stone-900">Cara Pembayaran via QRIS:</p>
                  <ol className="list-decimal pl-4 space-y-1.5 text-[11.5px]">
                    <li>Buka aplikasi m-Banking (BCA, Mandiri, BRI, BNI) atau e-Wallet (GoPay, OVO, ShopeePay, DANA).</li>
                    <li>Pilih menu <strong>Scan / Bayar QRIS</strong>.</li>
                    <li>Arahkan kamera ke kode QR di samping (atau simpan gambar jika lewat HP).</li>
                    <li>Pastikan nama merchant adalah <strong>{settings.qrisMerchantName || "OPTIK I SEE YOU"}</strong>.</li>
                    <li>Masukkan nominal persis: <strong>Rp {order.grandTotal.toLocaleString("id-ID")}</strong>.</li>
                    <li>Selesaikan transaksi dan simpan tangkapan layar (screenshot) bukti pembayaran.</li>
                  </ol>
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-isy-line bg-white p-6 space-y-4">
              <div className="flex items-center gap-2.5 pb-3 border-b border-isy-line">
                <CreditCard className="h-5 w-5 text-isy-emerald" />
                <h2 className="text-base font-bold text-isy-ink">
                  Transfer Bank BCA Resmi
                </h2>
              </div>

              <div className="rounded-2xl bg-blue-50/70 border border-blue-200 p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-blue-800">
                      Bank Tujuan
                    </span>
                    <p className="text-sm font-black text-blue-950">BANK CENTRAL ASIA (BCA)</p>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-200 text-blue-900">
                    BCA
                  </span>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-blue-200/60">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-blue-800">
                      Nomor Rekening
                    </span>
                    <p className="text-lg font-black font-mono text-blue-950">
                      {settings.bcaAccountNumber || "0462207903"}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={copyAccountNumber}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-blue-300 px-3 py-1.5 text-xs font-bold text-blue-900 hover:bg-blue-50 transition-colors shadow-2xs"
                  >
                    {copiedAccount ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                    <span>{copiedAccount ? "Tersalin!" : "Salin No. Rek"}</span>
                  </button>
                </div>

                <div className="pt-2 border-t border-blue-200/60">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-blue-800">
                    Nama Pemilik Rekening
                  </span>
                  <p className="text-xs font-bold text-blue-950">
                    {settings.bcaAccountName || "ERLINA SETIANI"}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Upload Proof or Confirm via WhatsApp */}
          <div className="rounded-2xl border border-isy-line bg-white p-6 space-y-4">
            <h3 className="text-sm font-bold text-isy-ink">
              Konfirmasi Bukti Pembayaran
            </h3>

            {uploadSuccess ? (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-center space-y-2">
                <CheckCircle2 className="h-8 w-8 text-emerald-600 mx-auto" />
                <p className="text-sm font-bold text-emerald-950">
                  Bukti Pembayaran Berhasil Diunggah!
                </p>
                <p className="text-xs text-emerald-800 max-w-md mx-auto leading-relaxed">
                  Pesananmu kini berstatus <strong className="font-bold">Menunggu Verifikasi CS</strong>. Tim kami akan segera memproses verifikasi dan mengirim nomor resi ke nomor WhatsApp Anda.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-xs text-stone-500 leading-relaxed">
                  Setelah melakukan transfer atau scan QRIS, silakan unggah foto bukti transfer di bawah ini:
                </p>

                <div className="flex flex-col sm:flex-row items-center gap-3">
                  <label className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl border border-isy-line bg-stone-50 hover:bg-stone-100 px-4 py-2.5 text-xs font-bold text-stone-700 cursor-pointer transition-colors">
                    <Upload className="h-4 w-4" />
                    <span>{proofFile ? proofFile.name : "Pilih Foto Bukti Transfer"}</span>
                    <input
                      type="file"
                      accept="image/*,application/pdf"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </label>

                  {proofFile && (
                    <button
                      type="button"
                      disabled={isUploading}
                      onClick={handleUploadProof}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-isy-emerald hover:bg-isy-emerald-hover text-white px-5 py-2.5 text-xs font-bold shadow-sm transition-all active:scale-95 disabled:opacity-60"
                    >
                      {isUploading ? "Mengunggah..." : "Unggah Bukti Sekarang"}
                    </button>
                  )}
                </div>

                {errorMsg && (
                  <p className="text-xs text-rose-600 font-semibold">{errorMsg}</p>
                )}
              </div>
            )}

            <div className="pt-4 border-t border-isy-line flex flex-col sm:flex-row items-center justify-between gap-3">
              <span className="text-xs text-stone-500">
                Atau kirim bukti langsung lewat WhatsApp:
              </span>
              <a
                href={directWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-white px-5 py-2.5 text-xs font-bold shadow-md transition-all active:scale-95 cursor-pointer"
              >
                <Image
                  src="/logo/Logo-Whatsapp.png"
                  alt="WhatsApp CS"
                  width={18}
                  height={18}
                  className="h-4.5 w-4.5 object-contain"
                />
                <span>Konfirmasi via WhatsApp CS</span>
              </a>
            </div>
          </div>

          {/* Navigation Links */}
          <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-3">
            <Link
              href={`/marketplace/lacak?query=${order.orderCode}`}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-isy-emerald hover:underline"
            >
              <span>Lacak Status Pesanan Ini</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>

            <Link
              href="/marketplace"
              className="text-xs text-stone-500 hover:text-stone-800"
            >
              Kembali ke Beranda Marketplace
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
