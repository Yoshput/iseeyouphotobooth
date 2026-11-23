import Link from "next/link";
import Image from "next/image";
import { ShieldCheck, Truck, Clock, MessageSquare, CheckCircle2 } from "lucide-react";

export default function MarketplaceFooter() {
  return (
    <footer className="border-t border-isy-line bg-[#F8F5ED] text-isy-text-primary">
      {/* 4 Pillars Trust Bar */}
      <div className="border-b border-isy-line/80 bg-white/70 py-6">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-4 px-4 sm:px-6 md:grid-cols-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-isy-mist text-isy-emerald">
              <ShieldCheck className="h-5 w-5 text-isy-green-bright" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-isy-emerald">100% Produk Original</h4>
              <p className="text-[11px] text-isy-text-secondary">Kualitas optik terstandarisasi</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-isy-mist text-isy-emerald">
              <Truck className="h-5 w-5 text-isy-green-bright" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-isy-emerald">Pengiriman Cepat</h4>
              <p className="text-[11px] text-isy-text-secondary">Ekspedisi terpercaya se-Indonesia</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-isy-mist text-isy-emerald">
              <CheckCircle2 className="h-5 w-5 text-isy-green-bright" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-isy-emerald">Presisi Lab CNC</h4>
              <p className="text-[11px] text-isy-text-secondary">Pemotongan lensa digital akurat</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-isy-mist text-isy-emerald">
              <MessageSquare className="h-5 w-5 text-isy-green-bright" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-isy-emerald">Konsultasi CS Ramah</h4>
              <p className="text-[11px] text-isy-text-secondary">Respon cepat via WhatsApp</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Content */}
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand Info */}
          <div className="space-y-4">
            <Image
              src="/logo.webp"
              alt="Optik I See You"
              width={140}
              height={45}
              className="h-9 w-auto object-contain"
            />
            <p className="text-xs leading-relaxed text-isy-text-secondary">
              Platform e-commerce resmi <strong>Optik I See You</strong>. Temukan frame kacamata trendi, pasang lensa resep berkualitas tinggi, dan nikmati kemudahan transaksi aman langsung ke depan pintu Anda.
            </p>
            <div className="pt-1">
              <span className="inline-block rounded-lg bg-isy-mist px-2.5 py-1 text-[11px] font-bold text-isy-emerald border border-isy-line">
                Sahabat Mata Trendy Anda
              </span>
            </div>
          </div>

          {/* Navigasi Marketplace */}
          <div className="space-y-3">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-isy-emerald">
              Marketplace
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/marketplace/katalog" className="text-isy-text-secondary hover:text-isy-emerald transition-colors">
                  Katalog Frame Kacamata
                </Link>
              </li>
              <li>
                <Link href="/marketplace/request-frame" className="text-isy-text-secondary hover:text-isy-emerald transition-colors">
                  Request Model Frame Khusus
                </Link>
              </li>
              <li>
                <Link href="/marketplace/lacak" className="text-isy-text-secondary hover:text-isy-emerald transition-colors">
                  Lacak Status Pesanan
                </Link>
              </li>
              <li>
                <Link href="/try-on" className="text-isy-text-secondary hover:text-isy-emerald transition-colors">
                  Coba Kacamata Virtual (AR Try-On)
                </Link>
              </li>
              <li>
                <Link href="/softlens" className="text-isy-text-secondary hover:text-isy-emerald transition-colors">
                  Koleksi Softlens Kemenkes RI
                </Link>
              </li>
            </ul>
          </div>

          {/* Layanan Pembayaran & CS */}
          <div className="space-y-3">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-isy-emerald">
              Pembayaran &amp; CS
            </h4>
            <p className="text-xs text-isy-text-secondary leading-relaxed">
              Mendukung QRIS Resmi (Semua Bank &amp; E-Wallet) serta Transfer Bank BCA:
            </p>
            <div className="rounded-xl border border-isy-line bg-white p-3 text-xs">
              <p className="font-bold text-isy-emerald">Bank BCA</p>
              <p className="font-mono text-sm font-extrabold text-isy-ink tracking-wide">0462207903</p>
              <p className="text-[11px] text-stone-500">a.n. ERLINA SETIANI</p>
            </div>
            <div className="pt-1">
              <a
                href="https://wa.me/628214601328"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-[#25D366] px-3.5 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#20ba59] transition-all"
              >
                <span>WhatsApp CS: +62 821-4601-328</span>
              </a>
            </div>
          </div>

          {/* 4 Cabang Resmi */}
          <div className="space-y-3">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-isy-emerald">
              4 Cabang Resmi
            </h4>
            <div className="space-y-2 text-xs text-isy-text-secondary">
              <p>
                <strong className="text-isy-ink">Purwokerto:</strong> Jl. Sunan Ampel No.5, Sidamulya
              </p>
              <p>
                <strong className="text-isy-ink">Purbalingga:</strong> Jl. Onje No.1, Purbalingga Lor
              </p>
              <p>
                <strong className="text-isy-ink">Wonosobo:</strong> Jl. Jenderal Soedirman
              </p>
              <p>
                <strong className="text-isy-ink">Cilacap:</strong> Jl. Rinjani Depan Perum GRP No.2
              </p>
            </div>
          </div>
        </div>

        {/* Bottom copyright & legal */}
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-isy-line/80 pt-6 text-center sm:flex-row sm:text-left text-[11px] text-isy-text-secondary">
          <p>© {new Date().getFullYear()} Optik I See You. Hak Cipta Dilindungi.</p>
          <div className="flex items-center gap-4">
            <Link href="/kebijakan-privasi" className="hover:text-isy-emerald transition-colors">
              Kebijakan Privasi
            </Link>
            <span>•</span>
            <Link href="/syarat-ketentuan" className="hover:text-isy-emerald transition-colors">
              Syarat &amp; Ketentuan
            </Link>
            <span>•</span>
            <Link href="/" className="hover:text-isy-emerald transition-colors">
              Website Utama
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
