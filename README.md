# 📱 FinTracker — AI Personal Finance Tracker (Frontend Client)

Repositori Frontend Client untuk **FinTracker**, aplikasi pencatat dan asisten keuangan pribadi berbasis web dengan pendekatan **Mobile-First (Warm Editorial Fintech)**. Dibangun menggunakan **Next.js 14 (App Router)**, **React 18**, **TypeScript**, dan **Tailwind CSS**, serta terhubung ke Express REST API Backend.

---

## 🛠️ Tech Stack & Library Utama

*   **Framework Utama:** Next.js 14 (App Router) & React 18
*   **Styling & Tema:** Tailwind CSS (`Plus Jakarta Sans` & `Inter`, tema Light Mode kertas hangat dengan `100dvh` mobile-first shell)
*   **Visualisasi Data:** Recharts (Grafik batang ganda 6 bulan)
*   **Icons & Brand:** Lucide React & komponen custom `BrandLogo` (beserta `icon.svg`, `apple-icon.png`, `favicon.ico`)
*   **HTTP Client:** Axios (interceptor JWT, auto-normalisasi base URL `/api`, dan error handler)
*   **State & Data Hooks:** React Context API (`AuthContext`) & Custom Hooks (`src/hooks/`)

---

## ✨ Fitur Antarmuka Pengguna (UI/UX)

1.  **Tampilan Mobile-First & Bottom Navigation:**
    *   Container terpusat (`max-w-[460px]`) untuk pengalaman seperti aplikasi mobile di HP maupun desktop.
    *   **Bottom Navigation Bar** 5 slot: **Beranda**, **Transaksi**, tombol cepat **`+` (Catat Transaksi)**, **FinAI**, dan **Akun**.

2.  **Dashboard Finansial:**
    *   Kartu **Total Saldo** dengan toggle sembunyikan/tampilkan nominal, serta ringkasan **Pemasukan** dan **Pengeluaran** bulan berjalan.
    *   Grafik batang ganda **Tren Keuangan 6 Bulan** (`Masuk` vs `Keluar`) dan chip persentase kategori pengeluaran teratas.
    *   Daftar transaksi terbaru dengan tautan cepat ke riwayat lengkap.

3.  **Manajemen Transaksi CRUD:**
    *   Pencarian transaksi berbasis server-side (debounced) + 4 filter cepat (**Semua**, **Pemasukan**, **Pengeluaran**, **Kategori**).
    *   Daftar transaksi dikelompokkan berdasarkan tanggal (`HARI INI`, `KEMARIN`, dst.) dengan tap baris untuk membuka sheet detail, edit, atau hapus.
    *   Modal **Catat / Edit Transaksi** (`TransactionFormModal`) dilengkapi tombol **Auto AI** untuk memprediksi kategori secara otomatis dari deskripsi.

4.  **Asisten FinAI (Chat):**
    *   Layar chat dengan tinggi pas viewport (`100dvh`) dan chip prompt cepat.
    *   Drawer **Riwayat Percakapan** untuk membuka sesi lama, memulai chat baru, menghapus satu sesi, atau menghapus seluruh riwayat chat.
    *   Rendering pesan aman berbasis elemen React (tanpa `dangerouslySetInnerHTML`).

5.  **Autentikasi & Halaman Akun:**
    *   Landing page publik dengan sticky bottom CTA dock, serta halaman Login & Registrasi.
    *   Proteksi rute untuk halaman dashboard dan halaman **Akun** dengan popup konfirmasi keluar.

---

## 📋 Struktur Folder Frontend

```text
client/
├── src/
│   ├── app/
│   │   ├── (auth)/               # Halaman publik login & register
│   │   ├── (dashboard)/          # Halaman terproteksi (dashboard, transactions, chat, account)
│   │   ├── apple-icon.png        # App icon iOS (180x180)
│   │   ├── favicon.ico           # Favicon multi-resolusi
│   │   ├── globals.css           # Tailwind & design tokens
│   │   ├── icon.svg              # Vector icon FinTracker
│   │   ├── layout.tsx            # Root layout & providers
│   │   └── page.tsx              # Landing page mobile-first
│   ├── components/
│   │   ├── layout/               # BottomNav & DashboardLayout
│   │   ├── transactions/         # CategoryIcon & TransactionFormModal
│   │   └── ui/                   # Primitif UI (BrandLogo, Button, Dialog, Input, Toast, dll)
│   ├── context/                  # AuthContext untuk status autentikasi global
│   ├── hooks/                    # Custom hooks (useDashboard, useTransactions, useChat)
│   ├── lib/                      # Utilitas formatting Rupiah & tanggal (utils.ts)
│   ├── services/                 # Axios client & API service per domain (auth, transaction, ai)
│   └── types/                    # TypeScript interfaces
├── .env.example                  # Template environment variables
├── next.config.mjs               # Konfigurasi Next.js
├── tailwind.config.ts            # Konfigurasi Tailwind CSS
├── tsconfig.json                 # Konfigurasi TypeScript
└── package.json                  # Daftar dependencies & scripts
```

---

## ⚙️ Persyaratan Sistem (Prerequisites)

*   [Node.js](https://nodejs.org/) (versi 18 ke atas)
*   **Backend Server** sudah berjalan (lokal `http://localhost:5000` atau URL Vercel Backend)

---

## 🚀 Panduan Instalasi & Menjalankan Lokal

1.  **Pindah ke direktori client & install dependencies:**
    ```bash
    cd client
    npm install
    ```

2.  **Konfigurasi Environment Variables:**
    Salin `.env.example` menjadi `.env.local`:
    ```env
    NEXT_PUBLIC_API_URL="http://localhost:5000/api"
    ```

3.  **Jalankan mode development:**
    ```bash
    npm run dev
    ```
    Aplikasi dapat diakses di **`http://localhost:3000`**.

4.  **Verifikasi & Production Build:**
    ```bash
    npx tsc --noEmit
    npm run lint
    npm run build
    npm run start
    ```

---

## ☁️ Deploy ke Vercel

1. Import repository `client` sebagai project baru di Vercel.
2. Tambahkan Environment Variable di Vercel Dashboard:
   *   **Key:** `NEXT_PUBLIC_API_URL`
   *   **Value:** `https://<domain-backend-anda>.vercel.app/api`
   *   **Type:** **Config** *(jangan gunakan tipe Secret untuk variabel berawalan `NEXT_PUBLIC_`)*
3. Setelah menyimpan atau mengubah `NEXT_PUBLIC_API_URL`, lakukan **Redeploy** agar nilai baru ikut ter-embed pada build Next.js.
