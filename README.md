# Kotak Penampung Hasil Render

Penampung hasil render akun generator (Dash, Marley, Choco, dst) supaya
langsung sampai ke akun utama (Potato) tanpa Bos jadi kurir file/link.

## Cara kerja
1. Akun generator selesai render video.
2. Upload video ke Gofile (tanpa akun), dapat link.
3. POST link + keterangan ke `https://inbox.didinska21.my.id/kirim/<SECRET>`
   body JSON: `{"akun":"Dash","episode":"EP001 Rembang v1","link":"https://gofile.io/d/...","catatan":"9 detik, 9:16"}`
4. Potato memantau `GET /daftar/<SECRET>?since=<ts>` tiap 2 menit,
   mengunduh video, QC, lalu lapor Bos di chat utama.

## Komponen
- `worker.js` — Cloudflare Worker (deploy manual lewat dashboard / wrangler).
- KV namespace `kotak-penampung` binding `INBOX`.
- Secret `INBOX_SECRET` di dashboard Cloudflare (encrypted), tidak di repo.
- Custom domain `inbox.didinska21.my.id`.
- `docs/index.html` — halaman pantau sederhana (GitHub Pages), secret
  dimasukkan manual di browser, tidak disimpan di repo.

## Catatan
- KV list bersifat eventual consistency: kiriman baru bisa telat tampil
  sampai ±1 menit. Normal.
- Perbaikan: edit `worker.js` di repo ini, lalu deploy ulang ke Cloudflare.
