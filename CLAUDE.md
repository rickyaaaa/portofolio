# Ricksite Studio website

Astro static site. `npm run build` outputs `dist/`. A push to `main` deploys to production.

## Aturan

- Jangan push ke `main`. Commit lokal saja, Ricky yang push.
- Copy situs: jangan pakai em dash, rentang angka pakai tanda hubung biasa ("3-5 minggu").

### Landing page iklan `/ctlp/` (acuan: `docs/PRD-ctlp.md`)

- Semua tombol WA lewat satu fungsi, `openWhatsApp(source)` di `src/scripts/ctlp.js`. Tombol baru cukup `<WaButton cta="...">` atau `data-wa-cta="..."`. Jangan menulis link `wa.me` di HTML.
- Event klik WA = `AddToCart`, tidak boleh `Purchase`. Purchase dikirim ricksite-leads lewat CAPI saat lead jadi Closing.
- Baris `(Kode: RS-XXXXXX)` di pesan WA dan POST ke `CLICK_ENDPOINT_URL` jangan dihapus: ROAS per iklan dihitung dari situ.
- `noindex, nofollow` tetap.
- Semua teks, harga, varian, dan ID video ada di `src/data/ctlp.ts`.
