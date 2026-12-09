/**
 * Configuration for the CTLP (click-to-landing-page) Meta Ads page.
 *
 * Every piece of copy, price, WhatsApp setting and portfolio entry on the page
 * comes from this file, so a new niche (LMS, ERP kontraktor, ...) is one more
 * entry in SEGMENTS and nothing else. Each segment is built as its own static
 * page: the default at the page root, the others at <root>/<id>/. A visitor
 * who arrives at the root with ?seg=<id> is sent to that segment's page by a
 * tiny script in <head>, before the Pixel fires PageView.
 *
 * Search for "TODO" for everything that still has to be confirmed. Nothing
 * here may claim a number that is not Ricksite Studio's own.
 *
 * Pixel ID and Clarity ID are shared with /konsultasi and live in landing.ts.
 */
import { LANDING_WHATSAPP_NUMBER, PRIVACY_URL } from './landing';

/* -------------------------------------------------------------------------
 * Shared settings
 * ---------------------------------------------------------------------- */

/**
 * ricksite-leads endpoint that records each WhatsApp click (POST /api/clicks).
 *
 * TODO: endpoint klik - this route does not exist yet in ricksite-leads (the
 * repo only has POST /api/leads/{workspace}), so this is '' for now and no
 * request is sent. The click, the Pixel event and the WhatsApp redirect all
 * work without it, but clicks are not stored, so a later Purchase cannot be
 * matched to its ad. Once deployed, set it to e.g.
 * 'https://leads.ricksitestudio.com/api/clicks'.
 * The PRD names leads.ricksitestudio.com; the tool currently answers on
 * capi.ricksitestudio.com. Use whichever host the endpoint ships on: it must
 * be under ricksitestudio.com so the _fbp/_fbc cookies stay first-party.
 */
export const CLICK_ENDPOINT_URL = '';

/** Wait at most this long for the endpoint before opening WhatsApp anyway. */
export const CLICK_ENDPOINT_TIMEOUT_MS = 1500;

/** Prefix of the reference code put in the WhatsApp message (RS-4F9A2C). */
export const REF_PREFIX = 'RS-';

/** The segment served at the page root and used when ?seg= is absent or unknown. */
export const DEFAULT_SEG = 'travel';

export const PROMO = {
  /**
   * TODO: tanggal promo - end of the promo, Jakarta time. After this moment
   * the promo badge, the bonus section and the promo line in the closing CTA
   * hide themselves in the browser, so an old build never shows an expired
   * deadline.
   */
  endsAt: '2026-12-31T23:59:59+07:00',
  /** Badge label; the date is appended automatically ("s/d 31 Desember"). */
  label: 'Promo akhir tahun',
};

export { PRIVACY_URL };

/* -------------------------------------------------------------------------
 * Types
 * ---------------------------------------------------------------------- */

export type IconName =
  | 'chat'
  | 'transfer'
  | 'cancel'
  | 'clock'
  | 'percent'
  | 'package'
  | 'calendar'
  | 'card'
  | 'check'
  | 'gift'
  | 'wrench'
  | 'dashboard'
  | 'globe'
  | 'pencil';

export interface Step {
  title: string;
  text: string;
}

export interface PortfolioItem {
  name: string;
  /** Short label under the name, e.g. "Website tour operator, Bali". */
  type: string;
  url?: string;
  /**
   * Screenshot under public/, served from the main domain so it also loads on
   * the subdomain. null renders a text-only card.
   */
  image: { src: string; width: number; height: number } | null;
}

export interface Feature {
  icon: IconName;
  title: string;
  text: string;
}

export interface Faq {
  q: string;
  a: string;
}

export interface CtlpSegment {
  id: string;
  meta: { title: string; description: string };

  /** Sent to WhatsApp; " (Kode: RS-XXXXXX)" is appended to it. */
  waMessage: string;
  /** content_name on the Pixel Contact event. */
  contentName: string;

  hero: {
    /** Headline split so the highlighted part can be styled. */
    headline: { before: string; highlight: string; after?: string };
    sub: string;
    /** Estimated delivery time, shown under the sub. */
    estimate: string;
    ctaLabel: string;
    ctaNote: string;
  };

  problems: {
    heading: string;
    items: { icon: IconName; text: string }[];
    /** One line under the list naming the common cause. */
    closing?: string;
  };

  solution: { heading: string; lead: string; steps: Step[]; ctaLabel: string };

  /** "Yang kamu dapat": a grid of feature cards, then the price line. */
  offer: {
    heading: string;
    features: Feature[];
    /** TODO: harga - the exact price, e.g. 'Rp4.990.000'. */
    price: string;
    priceNote: string;
    /** Shown collapsed under the price, so nobody is surprised later. */
    excludes: string[];
  };

  comparison: {
    heading: string;
    lead: string;
    /** Assumptions of the worked example. All of them are printed on the page. */
    bookingsPerMonth: number;
    avgBookingValue: number;
    otaCommissionPct: number;
    gatewayFeePct: number;
    gatewayFeeLabel: string;
    footnote: string;
  };

  bonus: { heading: string; lead: string; items: { title: string; text: string }[] };

  portfolio: { heading: string; lead: string; items: PortfolioItem[] };

  process: { heading: string; steps: (Step & { when: string })[] };

  /**
   * TODO: kuota slot - only fill this in if the monthly intake really is
   * capped, with the number from your own capacity. null hides the section.
   */
  slots: { perMonth: number; text: string } | null;

  faqHeading: string;
  faqs: Faq[];

  closing: { heading: string; sub: string; ctaLabel: string };
}

/* -------------------------------------------------------------------------
 * Segments
 * ---------------------------------------------------------------------- */

const travel: CtlpSegment = {
  id: 'travel',
  meta: {
    title: 'Website Travel + Booking & Pembayaran Otomatis, Modal 5 Jutaan | Ricksite Studio',
    description:
      'Website travel dengan booking system dan pembayaran otomatis. Tamu pilih paket, bayar sendiri, status langsung Lunas. Konsultasi gratis via WhatsApp.',
  },

  waMessage: 'Halo Ricksite Studio, saya mau konsultasi website travel + booking system.',
  contentName: 'ctlp_travel',

  hero: {
    headline: {
      before: 'Modal 5 jutaan, website travel dengan ',
      highlight: 'booking system dan pembayaran otomatis',
    },
    sub: 'Tamu pilih paket, isi tanggal, bayar sendiri. Status langsung berubah jadi Lunas di dashboard kamu, tanpa cek mutasi.',
    // TODO: estimasi - confirm against your current capacity.
    estimate: 'Estimasi jadi 3–5 minggu kerja',
    ctaLabel: 'Konsultasi via WhatsApp',
    ctaNote: 'Tanpa isi form. Langsung ngobrol sama Ricky.',
  },

  problems: {
    heading: 'Masih ngalamin ini?',
    items: [
      { icon: 'chat', text: 'Bales chat calon tamu satu-satu, padahal pertanyaannya itu-itu aja.' },
      { icon: 'transfer', text: 'Nunggu tamu transfer, terus cek mutasi rekening manual satu per satu.' },
      { icon: 'cancel', text: 'Tamu udah bilang fix, ujung-ujungnya cancel karena belum bayar.' },
      { icon: 'clock', text: 'Chat telat dibalas sebentar, tamu keburu booking di travel lain.' },
      { icon: 'percent', text: 'Tiap booking lewat OTA, komisinya kepotong lumayan.' },
    ],
    closing: 'Semua ini berawal dari booking lewat chat tanpa pembayaran di depan.',
  },

  solution: {
    heading: 'Tamu booking dan bayar sendiri, kamu tinggal terima beres',
    lead: 'Website kamu yang melayani tamu, termasuk di jam kamu lagi tidur atau lagi guiding.',
    steps: [
      { title: 'Pilih paket', text: 'Tamu lihat itinerary, harga, dan apa yang termasuk di tiap paket.' },
      { title: 'Isi tanggal & jumlah orang', text: 'Total harga dihitung otomatis sesuai jumlah peserta.' },
      { title: 'Bayar', text: 'Lewat payment gateway: QRIS, virtual account, atau e-wallet.' },
      { title: 'Dapat konfirmasi', text: 'Status jadi Lunas, tamu dan kamu sama-sama dapat notifikasi.' },
    ],
    ctaLabel: 'Lihat Demo via WhatsApp',
  },

  offer: {
    heading: 'Yang kamu dapat di paket 5 jutaan',
    // TODO: harga - the main site lists travel "Ultimate" (booking + payment
    // gateway) at Rp6.000.000 in pricing.ts. Put the exact ad price here and
    // decide whether pricing.ts should follow.
    price: 'Rp 5 jutaan',
    priceNote: 'Sekali bayar. DP 50% di awal, pelunasan setelah website live.',
    // TODO: isi paket - confirm every card (PRD: Pertanyaan terbuka).
    features: [
      {
        icon: 'calendar',
        title: 'Sistem booking otomatis',
        text: 'Tamu pilih paket, tanggal, dan jumlah orang. Total harga dihitung sendiri oleh sistem.',
      },
      {
        icon: 'card',
        title: 'Pembayaran online otomatis',
        text: 'QRIS, virtual account, atau e-wallet lewat Midtrans, Tripay, atau Xendit. Dana masuk ke akun payment gateway atas nama bisnismu.',
      },
      {
        icon: 'check',
        title: 'Status Lunas & notifikasi',
        text: 'Status berubah dari Menunggu ke Lunas tanpa cek mutasi. Tamu dan kamu dapat email tiap ada booking.',
      },
      {
        icon: 'package',
        title: 'Katalog paket tour',
        text: 'Itinerary, harga, dan apa yang termasuk di tiap paket, lengkap dengan filter.',
      },
      {
        icon: 'dashboard',
        title: 'Dashboard admin',
        text: 'Tambah, ubah, atau hapus paket dan jadwal kapan aja. Cek booking yang masuk dari HP.',
      },
      {
        icon: 'globe',
        title: 'Domain .com + hosting 1 tahun',
        text: 'Website 5–7 halaman yang tampil rapi di HP. Kamu nggak perlu ngurus server.',
      },
      {
        icon: 'pencil',
        title: '4x revisi desain',
        text: 'Selama pengerjaan, sampai tampilannya pas dengan brand travel kamu.',
      },
    ],
    excludes: [
      'Biaya transaksi payment gateway (dipotong per transaksi oleh penyedia)',
      'Perpanjangan domain & hosting mulai tahun kedua',
      'Foto, video, dan penulisan deskripsi paket',
      'Fitur custom di luar daftar di atas (multi-vendor, aplikasi HP, dll.)',
    ],
  },

  comparison: {
    heading: 'Lewat OTA vs website sendiri',
    lead: 'OTA tetap berguna buat menjangkau tamu baru. Tapi tamu yang datang dari Instagram, iklan, atau repeat order lebih hemat kalau booking langsung di website kamu.',
    // TODO: asumsi - adjust if you have a better typical client profile.
    bookingsPerMonth: 20,
    avgBookingValue: 2_000_000,
    otaCommissionPct: 15,
    gatewayFeePct: 0.7,
    gatewayFeeLabel: 'QRIS',
    footnote:
      'Contoh ilustrasi, bukan janji hasil. Komisi OTA berbeda per platform dan kontrak (umumnya belasan sampai 20-an persen). Biaya payment gateway berbeda per metode bayar; cek tarif terbaru di penyedia.',
  },

  bonus: {
    heading: 'Bonus promo akhir tahun',
    lead: 'Harga tetap, bonusnya yang nambah.',
    // TODO: bonus - confirm both bonuses.
    items: [
      {
        title: 'Gratis setup payment gateway',
        text: 'Kami bantu daftar, lengkapi verifikasi, dan sambungkan akun payment gateway sampai website siap terima pembayaran.',
      },
      {
        title: 'Gratis maintenance 1 bulan',
        text: 'Ada error dari sisi pengerjaan atau butuh bantuan pakai dashboard, tinggal chat.',
      },
    ],
  },

  portfolio: {
    heading: 'Website travel yang sudah kami kerjakan',
    lead: 'Klik untuk lihat langsung website-nya.',
    items: [
      {
        name: 'Abunawas Travel',
        type: 'Website travel + booking system',
        url: 'https://abunawastravel.id/',
        image: { src: '/assets/images/ricksite/projects/abunawas-travel.webp', width: 620, height: 560 },
      },
      {
        name: 'Bernard Bali Tours',
        type: 'Website tour operator, Bali',
        url: 'https://bernardbalitours.com/',
        image: { src: '/assets/images/ricksite/projects/bernard-bali-tours.webp', width: 620, height: 560 },
      },
      {
        name: 'Bali Rejeng Jeep Tour',
        type: 'Website jeep tour, Bali',
        url: 'https://balirejengjeeptour.com/',
        image: { src: '/assets/images/ricksite/projects/bali-rejeng-jeep-tour.webp', width: 620, height: 560 },
      },
      {
        name: 'Explorer Banggai',
        type: 'Website paket wisata, Banggai',
        url: 'https://explorerbanggai.com/',
        image: { src: '/assets/images/ricksite/projects/explorer-banggai.webp', width: 620, height: 560 },
      },
    ],
  },

  process: {
    heading: 'Prosesnya jelas dari awal',
    // TODO: estimasi hari kerja - match your own capacity.
    steps: [
      { when: 'Hari ini', title: 'Konsultasi', text: 'Ceritakan paket tour dan cara kamu terima booking sekarang. Gratis, via WhatsApp.' },
      { when: 'Hari 1', title: 'DP 50%', text: 'Setelah lingkup dan harga disepakati, DP untuk mulai pengerjaan.' },
      { when: '3–5 minggu', title: 'Pengerjaan', text: 'Desain, halaman paket, form booking, dan payment gateway dipasang lalu dites.' },
      { when: 'Serah terima', title: 'Live', text: 'Website online di domain kamu, akses admin dan panduan diserahkan.' },
      { when: 'Setelah live', title: 'Pelunasan', text: 'Sisa 50% dibayar setelah kamu cek sendiri semuanya jalan.' },
    ],
  },

  slots: null,

  faqHeading: 'Yang sering ditanyakan',
  // TODO: jawaban FAQ - confirm every answer against your current policy.
  faqs: [
    {
      q: 'Saya nggak ngerti teknis, bisa kelola sendiri?',
      a: 'Bisa. Kamu dapat dashboard admin plus panduan singkat untuk tambah paket, ganti harga, atur jadwal, dan cek booking yang masuk. Nggak perlu ngerti coding. Kalau masih bingung, tinggal chat.',
    },
    {
      q: 'Batas paket 5 jutaan itu apa aja?',
      a: 'Website 5–7 halaman, katalog paket tour, satu alur booking dengan satu payment gateway, dan dashboard admin. Kebutuhan di luar itu, seperti multi-bahasa, multi-vendor, atau aplikasi HP, kami hitung terpisah dan kami bilang di awal.',
    },
    {
      q: 'Berapa kali revisi?',
      a: 'Termasuk 4x revisi desain selama pengerjaan. Ganti isi paket, harga, dan foto setelah live bisa kamu lakukan sendiri dari dashboard, tanpa batas.',
    },
    {
      q: 'Saya sudah punya website, bisa di-upgrade?',
      a: 'Bisa. Kami cek dulu website lamamu. Kalau lebih efisien dibangun ulang, kami bilang terus terang. Domain lama tetap dipakai, jadi link yang sudah tersebar nggak hilang.',
    },
    {
      q: 'Skema pembayarannya gimana?',
      a: 'DP 50% di awal untuk mulai pengerjaan, pelunasan 50% setelah website live dan kamu cek sendiri. Pembayaran lewat transfer bank.',
    },
    {
      q: 'Berapa lama sampai website jadi?',
      a: 'Sekitar 3–5 minggu kerja setelah materi (paket, harga, foto) lengkap. Sebagian waktunya untuk verifikasi akun payment gateway, yang lamanya tergantung penyedia.',
    },
    {
      q: 'Ada biaya per transaksi?',
      a: 'Dari kami tidak ada. Yang ada biaya payment gateway, dipotong otomatis oleh penyedia dari tiap pembayaran, besarnya tergantung metode bayar (QRIS misalnya sekitar 0,7%). Banyak travel memasukkan biaya ini ke harga paket.',
    },
  ],

  closing: {
    heading: 'Siap punya website travel yang terima booking sendiri?',
    sub: 'Ngobrol dulu, gratis. Ceritakan paket tour kamu, nanti kami jelaskan alurnya dan berapa biayanya.',
    ctaLabel: 'Chat WhatsApp Sekarang',
  },
};

/**
 * Every segment, keyed by its ?seg= value. Add a niche by adding an entry
 * with the same shape as `travel` above; its page is built at <root>/<id>/.
 */
export const SEGMENTS: Record<string, CtlpSegment> = {
  travel,
};

export const WHATSAPP_NUMBER: string = LANDING_WHATSAPP_NUMBER;

/** wa.me link without a reference code: the no-JavaScript fallback href. */
export function waFallbackHref(seg: CtlpSegment): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(seg.waMessage)}`;
}
