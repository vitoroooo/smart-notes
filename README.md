# Smart Notes

Aplikasi pemindai catatan kuliah untuk Tugas Besar Sistem Multimedia (CBK2CAB3),
Kelompok Tujuh: Hafizh Vito El Kayyis, Fayyadh Irsyadul Haq, Davito Althafah Murnianto, Rafi Saputra, dan Rasya Putra Islami Pasha.

Versi online: https://sismul.vitooel.com

## Modul proposal dan implementasinya
| Modul | Implementasi |
|---|---|
| Akuisisi & Pengolahan | Kamera HP lewat `<input capture>`, deteksi tepi Canny, perspective transform, filter Kontras (hapus bayangan) dan Hitam-putih (adaptive threshold), editor sudut manual. |
| Kompresi | Foto diperkecil di HP (maks 2000 px, JPEG), hasil akhir WebP + thumbnail, PDF gabungan halaman. |
| Distribusi | REST API Node.js, storage adapter (lokal, siap diganti cloud), feed per kelas dan pertemuan. |
| Keamanan | Login JWT, kata sandi bcrypt, watermark nama + NIM dipasang di server, akses file hanya untuk anggota kelas. |

## Struktur folder
- `web/`: frontend HTML, CSS, JS (ES modules, tanpa build).
- `server/`: REST API Express (`routes/`, `services/`, `repositories/`, `storage/`, `processing/`).
- `processor/`: paket Python `smartnotes_processor` (OpenCV, Pillow) yang dipanggil server.

## Menjalankan di laptop
Kebutuhan: Node.js 22+, Python 3.11+.

```bash
cd processor
python -m venv .venv
.venv/Scripts/pip install -r requirements-dev.txt   # Linux/macOS: .venv/bin/pip

cd ../server
npm install
npm run init-env    # membuat server/.env dengan JWT_SECRET acak
npm start           # http://localhost:3000
```

Untuk demo dari HP, sambungkan HP ke Wi-Fi yang sama lalu buka alamat
`http://<IP-laptop>:3000` yang tercetak di terminal.

## Pengujian
```bash
cd processor && .venv/Scripts/python -m pytest -q   # 31 test pengolahan citra
cd server && npm test                               # 35 test API dan aturan akses
```

## Mengganti storage ke cloud
Driver storage memiliki 5 fungsi: `put`, `get`, `exists`, `remove`, `removePrefix`.
Tambahkan driver baru di `server/src/storage/create-storage.js` lalu set
`STORAGE_DRIVER` di `server/.env`. Service lain tidak perlu diubah.
