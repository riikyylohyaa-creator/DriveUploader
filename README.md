# Riikyy Uploader

Upload PPT langsung ke Google Drive (Vercel), dengan request hapus, anti-DDoS, dan tema Antigravity.

## Setup
1. Salin `.env.example` ke Environment Variables Vercel, isi semua nilainya.
2. `npm i` lalu `vercel dev` (lokal) / `vercel --prod`.
3. Admin: buka `/admin.html`, login dengan `ADMIN_PASSWORD`.

## Alur request hapus
User kirim form → file di Drive ditandai (`appProperties.deleteRequested`) + alasan di `description` →
admin menyetujui (file ke Trash, atau permanen jika `ADMIN_PERMANENT_DELETE=true`) atau menolak.

## Anti-DDoS (lapisan aplikasi)
Rate limit per-IP, auto-ban, proof-of-work (kesulitan adaptif, single-use), batas body, cek Origin,
CSP/HSTS, honeypot, kuota per jam, validasi tipe/ukuran file (dikunci ke Drive via `X-Upload-Content-Length`).
Untuk limit yang konsisten antar-instance, isi `UPSTASH_REDIS_REST_*`.
Serangan volumetrik ditangani jaringan Vercel — aktifkan juga **Vercel Firewall → Attack Challenge Mode** saat diserang.
