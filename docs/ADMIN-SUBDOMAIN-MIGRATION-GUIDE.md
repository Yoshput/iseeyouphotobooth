# 🔐 PANDUAN LENGKAP MIGRASI SUBDOMAIN ADMIN & PENGUATAN KEAMANAN
## Target: `admin.optikiseeyou.com`
**Website Publik:** `https://optikiseeyou.com`  
**Subdomain Admin:** `https://admin.optikiseeyou.com`  
**Status Implementasi:** SIAP DEPLOY & TERINTEGRASI

---

## 1. IKHTISAR ARSITEKTUR MULTI-TENANT SUBDOMAIN

Sistem routing Next.js App Router telah dikonfigurasi melalui `middleware.ts` untuk melayani dua hostname dari satu basis kode dan deployment tunggal tanpa duplikasi database:

1. **`optikiseeyou.com` (Website Publik)**:
   - Melayani katalog frame, katalog softlens, AR Try-On, photobooth, marketplace, promo, blog, dan booking cek mata.
   - Akses publik `/admin` diproteksi secara ketat. Setelah DNS subdomain aktif, `/admin` dapat otomatis di-redirect ke `https://admin.optikiseeyou.com` dengan mengaktifkan env `ENFORCE_ADMIN_SUBDOMAIN=true`.

2. **`admin.optikiseeyou.com` (Subdomain Admin Khusus)**:
   - Root `/` otomatis di-rewrite secara transparan ke modul `/admin`.
   - Path `/login` otomatis di-rewrite ke `/admin/login`.
   - Modul `/analytics`, `/katalog-frame`, `/softlens`, `/blog`, `/promosi`, `/media`, `/konten-website`, `/pengaturan`, `/sponsor`, `/pengguna` dapat diakses langsung tanpa prefix `/admin`.
   - Seluruh response pada subdomain ini diinjeksi header keamanan:
     - `X-Frame-Options: DENY` (Anti Clickjacking)
     - `X-Content-Type-Options: nosniff` (Anti MIME-Sniffing)
     - `Referrer-Policy: strict-origin-when-cross-origin`
     - `X-Robots-Tag: noindex, nofollow, noarchive, nosnippet` (Mencegah Google/mesin pencari mengindeks admin)
     - `Permissions-Policy: camera=(self), microphone=(), geolocation=()`

---

## 2. PANDUAN LANGKAH DEMI LANGKAH MIGRASI DNS & HOSTING

### Langkah 1: Tambahkan Subdomain di Vercel Dashboard
1. Buka [Vercel Dashboard](https://vercel.com/) -> Pilih project `isy-photobooth`.
2. Masuk ke tab **Settings** -> **Domains**.
3. Klik tombol **Add Domain**.
4. Masukkan nama domain: `admin.optikiseeyou.com`.
5. Vercel akan menampilkan instruksi CNAME record yang perlu diarahkan ke `cname.vercel-dns.com`.

### Langkah 2: Konfigurasi DNS di Cloudflare DNS Manager
1. Buka dashboard Cloudflare untuk zona `optikiseeyou.com`.
2. Masuk ke menu **DNS** -> **Records**.
3. Tambahkan Record CNAME baru:
   - **Type:** `CNAME`
   - **Name:** `admin`
   - **Target:** `cname.vercel-dns.com`
   - **Proxy status:** **Proxied (Orange Cloud)** *(Direkomendasikan untuk proteksi DDoS, WAF, dan Cloudflare Access)*
   - **TTL:** `Auto`
4. Simpan record.

### Langkah 3: Konfigurasi SSL/TLS di Cloudflare
1. Buka menu **SSL/TLS** di Cloudflare.
2. Pastikan mode enkripsi berada pada **Full (strict)**.
3. Edge Certificates Cloudflare akan otomatis menerbitkan sertifikat SSL Universal untuk wildcard `*.optikiseeyou.com` (mencakup `admin.optikiseeyou.com`).

### Langkah 4: (Opsional - Sangat Direkomendasikan) Cloudflare Zero Trust / Access
Untuk keamanan tingkat enterprise (*defense-in-depth*):
1. Buka **Cloudflare Zero Trust** -> **Access** -> **Applications**.
2. Klik **Add an Application** -> Pilih **Self-hosted**.
3. Application name: `Optik I See You Admin Portal`.
4. Application domain: `admin.optikiseeyou.com`.
5. Buat Policy aturan akses:
   - **Action:** `Allow`
   - **Rule:** Email khusus owner/admin (misal `@optikiseeyou.com`) atau OTP PIN email.
6. Dengan ini, siapapun di internet yang tidak memiliki otorisasi tidak akan dapat melihat form login admin.

### Langkah 5: Pengaturan Supabase Auth Callback URLs (Jika Supabase Aktif)
1. Buka Supabase Dashboard project Anda -> **Authentication** -> **URL Configuration**.
2. Pada bagian **Redirect URLs**, tambahkan:
   - `https://admin.optikiseeyou.com/**`
   - `https://admin.optikiseeyou.com/login`
3. Simpan perubahan.

### Langkah 6: Aktifkan Enforce Redirect di Environment Variables
Setelah verifikasi login di `https://admin.optikiseeyou.com` berhasil 100%:
1. Tambahkan environment variable di Vercel:
   ```env
   ENFORCE_ADMIN_SUBDOMAIN=true
   ```
2. Redeploy project.
3. Setiap kunjungan ke `https://optikiseeyou.com/admin` akan otomatis dialihkan (307 Redirect) ke `https://admin.optikiseeyou.com/`.

---

## 3. CHECKLIST INTEGRITAS KEAMANAN (SECURITY AUDIT)

- [x] **Server-side Session Authentication**: Verifikasi token kriptografis via cookie HttpOnly `isy_admin_session`.
- [x] **Cross-Subdomain Cookie Scope**: Atribut `Domain=.optikiseeyou.com` disematkan secara otomatis pada lingkungan produksi.
- [x] **Rate Limiting Login**: Maksimal 5 percobaan gagal per IP sebelum lockout 5 menit.
- [x] **Bot Honeypot**: Field perangkap `admin_trap_code` untuk memblokir crawler otomatis.
- [x] **Math CAPTCHA Challenge**: Mencegah serangan brute-force otomatis.
- [x] **Role Authorization**: Pemeriksaan hak akses `owner` vs `admin` pada setiap API Route Handler.
- [x] **No Public Registration**: Akun admin hanya dapat dibuat oleh Super Admin/Owner melalui menu Pengguna & Audit.
- [x] **Audit Logging**: Setiap aksi login, perubahan data, dan upload media dicatat di `audit_logs`.
- [x] **Noindex & Noarchive**: Header `X-Robots-Tag: noindex, nofollow` mencegah crawling search engine.
