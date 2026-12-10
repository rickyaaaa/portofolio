# PRD: landing page iklan `/ctlp/`

Terakhir diperbarui: 10 Desember 2026.

Landing page Meta Ads untuk segmen travel. Tanpa form, satu-satunya aksi adalah chat WhatsApp.
Campaign dioptimasi ke event **AddToCart**. Halaman `noindex, nofollow`.

## File

| File | Isi |
| --- | --- |
| `src/data/ctlp.ts` | Semua teks, harga, varian, ID video, link demo, tanggal promo |
| `src/components/ctlp/CtlpPage.astro` | Susunan halaman dan script pemilih varian di `<head>` |
| `src/components/ctlp/WaButton.astro` | Tombol WA |
| `src/components/ctlp/ByVariant.astro` | Teks yang berbeda per varian, dan `**tebal**` di judul |
| `src/scripts/ctlp.js` | `openWhatsApp()`, UTM, video, tombol sticky |
| `src/styles/ctlp.css` | Tampilan |
| `src/layouts/LandingLayout.astro` | Pixel `1560519885286328`, Clarity (dipakai juga oleh `/konsultasi`) |
| `src/data/landing.ts` | `PIXEL_ID`, `CLARITY_ID` |

## Urutan halaman

Header, hero (slot video di bawah headline), "Website lama tetap dipakai" (varian upgrade saja),
masalah, solusi, fitur + harga (varian 3juta: dua kartu paket), perbandingan OTA, bonus promo,
portfolio, proses, FAQ, penutup, footer. Di HP ada tombol WA sticky yang muncul setelah hero lewat.

## Tracking

Semua tombol WA memanggil `openWhatsApp(source)`. Sumber: `header`, `hero`, `upgrade`, `solution`,
`closing`, `footer`, `sticky` (dan `slots` kalau section itu diaktifkan).

1. Buat `eventId` (UUID) dan kode `RS-` + 6 karakter pertamanya.
2. Pixel `AddToCart`: `content_name`, `value`, `currency: IDR`, `utm_content`, `button`, dengan `eventID`.
3. POST klik ke ricksite-leads (`CLICK_ENDPOINT_URL`), tanpa ditunggu.
4. Setelah 300 ms buka `wa.me`, walaupun Pixel atau endpoint gagal.

Pesan WA:

```
<pesan varian>
(Ref: <utm_content atau organik>)
(Kode: RS-XXXXXX)
```

UTM dan `fbclid` dibaca saat halaman dibuka dan disimpan di `sessionStorage` (`ctlp_attr`).

Keputusan:

- **Pencatatan klik tetap aktif.** Brief awal minta `fetch` klik jadi TODO ke `leads.ricksitestudio.com`,
  tapi pencatatan itu sudah live di `capi.ricksitestudio.com` dan jadi dasar hitungan ROAS
  (kode di chat, Jadikan lead, Closing, Purchase lewat CAPI). Pindah host cukup ganti `CLICK_ENDPOINT_URL`.
- **Purchase tidak pernah dikirim dari halaman ini.**
- Tanpa JavaScript, tombol tidak bisa dipakai dan hero menampilkan nomor WA. Tidak ada link `wa.me` di HTML.

## Varian

Dipilih dari `utm_content` (huruf besar/kecil dan spasi tidak masalah, "3 JUTA DAPET APA" tetap kena).

| Varian | Kena kalau `utm_content` mengandung | `value` |
| --- | --- | --- |
| `3juta` | `3juta` | 3.000.000 |
| `upgrade` | `upgrade` | 5.000.000 (estimasi) |
| `default` | lainnya, kosong, atau tanpa JavaScript | 5.000.000 |

Semua varian ada di HTML. Script di `<head>` memasang `<html data-variant>` sebelum halaman digambar,
lalu CSS menyembunyikan elemen `data-v` yang tidak cocok, jadi tidak ada teks yang berkedip.

Iklan "upgrade" harus punya kata `upgrade` di nama iklannya, begitu juga `3juta`.

## Yang masih harus diisi

| Apa | Di mana |
| --- | --- |
| ID video YouTube (16:9, sekitar 1 menit) | `heroVideoId` di `src/data/ctlp.ts`. Kosong = slot tidak tampil |
| Link demo travel | `demoUrl` di `src/data/ctlp.ts`. Kosong = tombol tetap ke WA. Per 10 Des 2026 `demo.ricksitestudio.com` masih berisi prototype toko whisky |
| Project ID Microsoft Clarity | `CLARITY_ID` di `src/data/landing.ts` |
| Konfirmasi harga, bonus, FAQ, estimasi | Cari `TODO` di `src/data/ctlp.ts` |

## Perubahan 10 Desember 2026

- A. Klik WA dari `Contact` jadi `AddToCart`, satu fungsi `openWhatsApp()`, baris `(Ref: ...)`, tombol WA di footer, Clarity dimuat setelah halaman selesai.
- B. Varian `3juta` dan `upgrade`.
- C. Slot video YouTube lite di hero, `demoUrl`.
- D. Metode bayar dan estimasi dari satu nilai, tombol sticky muncul setelah hero lewat. Tanggal promo sudah satu nilai (`PROMO.endsAt`).
- E. Judul campuran tipis dan tebal, tombol pill hitam dengan panah, sudut lebih membulat, section fitur jadi gelap. Isi teks tidak berubah.
