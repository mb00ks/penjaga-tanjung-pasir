# Penjaga Tanjung Pasir

Game edukasi 3D di browser tentang literasi laut: dari sampah kita ke laut kita.
Dibuat dengan Three.js, tanpa proses build untuk versi online.

Isinya mengikuti materi Matrikulasi Ocean Literacy, program Tanjung Pasir Blue Village.

## Alur permainan

1. **Kampung sebelum hujan**: pungut sampah dan hentikan sumber kebocoran dalam 100 detik
2. **Pos pilah**: bersihkan kemasan, lalu pilah ke delapan wadah
3. **Sungai dan mangrove**: jaring sampah yang hanyut, bersihkan akar mangrove, tolong satwa
4. **Bank Sampah Biru**: timbang, periksa bacaan kamera, dan catat
5. **Kuis Kilat**, hasil akhir, dan tugas libur

Sampah yang terlewat di level 1 muncul lagi di level 3.

## Susunan

| Lokasi | Isi |
|---|---|
| `public/index.html` | Tampilan dan menu |
| `public/style.css` | Gaya tampilan |
| `public/js/core.js` | Adegan, air, kontrol, dan suara |
| `public/js/musik.js` | Lagu latar, disintesis di browser |
| `public/js/models.js` | Model 3D, daftar sampah, dan jenis wadah |
| `public/js/ui.js` | Dialog, kartu, dan penyimpanan kemajuan |
| `public/js/level1.js` sampai `level4.js` | Isi tiap level |
| `public/js/main.js` | Menu, kuis, dan hasil akhir |
| `public/vendor/` | Three.js dan font, beserta lisensinya |
| `tests/` | Uji otomatis lagu latar |
| `build.py` | Pembuat versi satu file |

## Mengubah permainan

- `TRASH` dan `CATS` di `models.js`: daftar sampah, wadah yang benar, dan penjelasannya
- `QUIZ` di `main.js`: soal kuis
- `LAGU` di `musik.js`: akor, melodi, dan tempo lagu latar
- `let time` di `level1.js` dan `level3.js`: batas waktu dalam detik

## Menjalankan

Buka `public/index.html` di browser. Tidak perlu server.

Versi satu file untuk dimainkan tanpa internet (hasilnya di `dist/`):

    python3 build.py

Uji lagu latar (butuh Node.js):

    node --test tests/*.test.mjs

## Menayangkan

Situs berjalan di Netlify. Folder yang tayang hanya `public/`, sesuai `netlify.toml`.
