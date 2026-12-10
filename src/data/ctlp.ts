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
 * ricksite-leads endpoint that records each WhatsApp click
 * (POST /api/clicks/{workspace}). Same workspace as the /konsultasi form
 * (landing.ts), since both pages share the Pixel and the origin. The URL is
 * also shown, ready to copy, on the workspace's edit page in the tool.
 *
 * Stored clicks show up under "Klik WA" there; turning a chat's reference
 * code into a lead carries the click's fbc/fbp over, so the later Purchase
 * can be matched to the ad. Set to '' to stop sending clicks; the Pixel event
 * and the WhatsApp redirect work without it.
 */
export const CLICK_ENDPOINT_URL =
  'https://capi.ricksitestudio.com/api/clicks/d6589724-4e2f-4f84-9881-5d2160a373de';

/** Pause between the click (Pixel event, click record) and opening WhatsApp. */
export const WA_DELAY_MS = 300;

/** Prefix of the reference code put in the WhatsApp message (RS-4F9A2C). */
export const REF_PREFIX = 'RS-';

/** The segment served at the page root and used when ?seg= is absent or unknown. */
export const DEFAULT_SEG = 'travel';

/** Payment methods, worded exactly as in the ads. */
const PAYMENT_METHODS = 'QRIS, virtual account, e-wallet, kartu';

/**
 * Delivery estimate: hero, process section and FAQ all read this.
 * TODO: estimasi - confirm against your current capacity.
 */
const ESTIMATE = '3-5 minggu kerja';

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

/**
 * Ad variants (message match): the hero, the WhatsApp message and the
 * highlighted package follow the ad the visitor came from.
 */
export const VARIANT_IDS = ['default', '3juta', 'upgrade'] as const;
export type VariantId = (typeof VARIANT_IDS)[number];
export type ByVariant<T> = Record<VariantId, T>;

/**
 * Which utm_content (the ad name) selects which variant; first match wins,
 * anything else is 'default'. Case-insensitive, and "3 JUTA" or "3-juta"
 * count as 3juta, because ad names are typed by hand. The leading group keeps
 * "13juta" out.
 */
export const VARIANT_RULES: { id: VariantId; pattern: string }[] = [
  { id: '3juta', pattern: '(^|[^0-9])3[^a-z0-9]*juta' },
  { id: 'upgrade', pattern: 'upgrade' },
];

/** What the WhatsApp message and the Pixel AddToCart event say per variant. */
export interface VariantTracking {
  /** "(Ref: <ad name>)" and "(Kode: RS-XXXXXX)" lines are appended to it. */
  waMessage: string;
  /** content_name on the event: the package name. */
  contentName: string;
  /** value on the event, in IDR. */
  value: number;
}

export interface Headline {
  before: string;
  highlight: string;
  after?: string;
}

export interface PackageCard {
  name: string;
  price: string;
  badge?: string;
  /** Line above the list, e.g. "Semua di paket 3 jutaan, plus:". */
  intro?: string;
  features: string[];
}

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

/** Headings: **double asterisks** mark the bold part, the rest is set light. */
export interface CtlpSegment {
  id: string;
  meta: { title: string; description: string };

  variants: ByVariant<VariantTracking>;

  /**
   * YouTube video ID of the explainer under the headline: the part after
   * "v=" or "youtu.be/", from a 16:9 video. '' leaves the slot out.
   */
  heroVideoId: string;
  /** Live demo opened by the button in the solution section. '' keeps it a WhatsApp button. */
  demoUrl: string;

  hero: {
    /** Split so the highlighted part can be styled. */
    headline: ByVariant<Headline>;
    sub: ByVariant<string>;
    /** Estimated delivery time, shown under the sub. */
    estimate: string;
    ctaLabel: ByVariant<string>;
    ctaNote: string;
  };

  /** 'upgrade' variant only: sits right under the hero. */
  upgrade: { heading: string; lead: string; steps: Step[]; ctaLabel: string };

  problems: {
    heading: string;
    items: { icon: IconName; text: string }[];
    /** One line under the list naming the common cause. */
    closing?: string;
  };

  solution: { eyebrow: ByVariant<string>; heading: string; lead: string; steps: Step[]; ctaLabel: string };

  /** '3juta' variant only: replaces the feature grid and price line of `offer`. */
  packages: { heading: string; cards: PackageCard[] };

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

  variants: {
    default: {
      waMessage: 'Halo Ricksite Studio, saya mau konsultasi website travel + booking system.',
      contentName: 'Paket Website Travel 5 Jutaan + Booking System',
      value: 5_000_000,
    },
    '3juta': {
      waMessage: 'Halo Ricksite Studio, saya mau tanya paket website travel 3 jutaan.',
      contentName: 'Paket Website Travel 3 Jutaan',
      value: 3_000_000,
    },
    upgrade: {
      waMessage: 'Halo Ricksite Studio, saya mau cek upgrade website travel saya: [tempel link website]',
      contentName: 'Upgrade Website Travel + Booking System',
      // Estimate: an upgrade is quoted after the check.
      value: 5_000_000,
    },
  },

  // TODO: video - paste the YouTube ID once the explainer is uploaded.
  heroVideoId: '',
  // TODO: demo - https://demo.ricksitestudio.com still shows the whisky shop
  // prototype (checked 10 Dec 2026). Fill this in once a travel demo is up.
  demoUrl: '',

  hero: {
    headline: {
      default: {
        before: 'Modal 5\u00a0jutaan, website travel dengan ',
        highlight: 'booking system dan pembayaran otomatis',
      },
      '3juta': {
        before: 'Website travel premium mulai 3\u00a0jutaan, ',
        highlight: 'bisa upgrade ke booking system',
      },
      upgrade: {
        before: 'Udah punya website travel? ',
        highlight: 'Tambahin booking system & pembayaran otomatis',
      },
    },
    sub: {
      default:
        'Tamu pilih paket, isi tanggal, bayar sendiri. Status langsung berubah jadi Lunas di dashboard kamu, tanpa cek mutasi.',
      '3juta':
        'Tampil rapi di HP, paket tour kamu ubah sendiri dari dashboard. Booking system dan pembayaran otomatis bisa ditambah saat kamu butuh.',
      upgrade:
        'Tamu pilih paket, isi tanggal, bayar sendiri. Kirim link website kamu, kami cek gratis apa aja yang perlu ditambah.',
    },
    estimate: `Estimasi jadi ${ESTIMATE}`,
    ctaLabel: {
      default: 'Konsultasi via WhatsApp',
      '3juta': 'Tanya Paket 3 Jutaan',
      upgrade: 'Cek Website Saya Gratis',
    },
    ctaNote: 'Tanpa isi form. Langsung ngobrol sama Ricky.',
  },

  upgrade: {
    heading: 'Website lama **tetap dipakai**',
    lead: 'Booking system dan pembayaran otomatis kami sambungkan ke website yang sudah kamu punya. Domain tetap sama, jadi link yang sudah tersebar nggak hilang.',
    steps: [
      { title: 'Kirim link website kamu', text: 'Lewat WhatsApp, nggak perlu isi form.' },
      { title: 'Kami cek gratis', text: 'Kami lihat apakah websitenya bisa langsung dipasangi booking system.' },
      {
        title: 'Kamu dapat jawaban jelas',
        text: 'Apa yang ditambah dan berapa biayanya. Kalau ternyata lebih hemat dibangun ulang, kami bilang terus terang.',
      },
    ],
    ctaLabel: 'Kirim Link untuk Dicek Gratis',
  },

  problems: {
    heading: 'Masih **ngalamin ini?**',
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
    eyebrow: { default: 'Solusinya', '3juta': 'Di paket 5 jutaan', upgrade: 'Setelah di-upgrade' },
    heading: 'Tamu booking dan bayar sendiri, **kamu tinggal terima beres**',
    lead: 'Website kamu yang melayani tamu, termasuk di jam kamu lagi tidur atau lagi guiding.',
    steps: [
      { title: 'Pilih paket', text: 'Tamu lihat itinerary, harga, dan apa yang termasuk di tiap paket.' },
      { title: 'Isi tanggal & jumlah orang', text: 'Total harga dihitung otomatis sesuai jumlah peserta.' },
      { title: 'Bayar', text: `Lewat payment gateway: ${PAYMENT_METHODS}.` },
      { title: 'Dapat konfirmasi', text: 'Status jadi Lunas, tamu dan kamu sama-sama dapat notifikasi.' },
    ],
    ctaLabel: 'Lihat Demo via WhatsApp',
  },

  packages: {
    heading: '**Mulai dari 3 jutaan,** upgrade saat kamu siap',
    cards: [
      {
        name: 'Website travel',
        price: 'Rp 3 jutaan',
        features: [
          'Tampilan premium & responsif',
          'Dashboard admin',
          'SEO on page + riset kata kunci',
          'Video panduan',
        ],
      },
      {
        name: 'Website travel + booking',
        price: 'Rp 5 jutaan',
        badge: 'Lengkap',
        intro: 'Semua di paket 3 jutaan, plus:',
        features: ['Booking system', 'Pembayaran otomatis'],
      },
    ],
  },

  offer: {
    heading: 'Yang kamu dapat di **paket 5 jutaan**',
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
        text: `${PAYMENT_METHODS}. Diproses Midtrans, Tripay, atau Xendit, dan dananya masuk ke akun payment gateway atas nama bisnismu.`,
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
        text: 'Website 5-7 halaman yang tampil rapi di HP. Kamu nggak perlu ngurus server.',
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
    heading: 'Lewat OTA vs **website sendiri**',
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
    heading: 'Bonus **promo akhir tahun**',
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
    heading: 'Website travel yang **sudah kami kerjakan**',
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
    heading: 'Prosesnya **jelas dari awal**',
    steps: [
      { when: 'Hari ini', title: 'Konsultasi', text: 'Ceritakan paket tour dan cara kamu terima booking sekarang. Gratis, via WhatsApp.' },
      { when: 'Hari 1', title: 'DP 50%', text: 'Setelah lingkup dan harga disepakati, DP untuk mulai pengerjaan.' },
      { when: ESTIMATE, title: 'Pengerjaan', text: 'Desain, halaman paket, form booking, dan payment gateway dipasang lalu dites.' },
      { when: 'Serah terima', title: 'Live', text: 'Website online di domain kamu, akses admin dan panduan diserahkan.' },
      { when: 'Setelah live', title: 'Pelunasan', text: 'Sisa 50% dibayar setelah kamu cek sendiri semuanya jalan.' },
    ],
  },

  slots: null,

  faqHeading: 'Yang **sering ditanyakan**',
  // TODO: jawaban FAQ - confirm every answer against your current policy.
  faqs: [
    {
      q: 'Saya nggak ngerti teknis, bisa kelola sendiri?',
      a: 'Bisa. Kamu dapat dashboard admin plus panduan singkat untuk tambah paket, ganti harga, atur jadwal, dan cek booking yang masuk. Nggak perlu ngerti coding. Kalau masih bingung, tinggal chat.',
    },
    {
      q: 'Batas paket 5 jutaan itu apa aja?',
      a: 'Website 5-7 halaman, katalog paket tour, satu alur booking dengan satu payment gateway, dan dashboard admin. Kebutuhan di luar itu, seperti multi-bahasa, multi-vendor, atau aplikasi HP, kami hitung terpisah dan kami bilang di awal.',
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
      a: `Sekitar ${ESTIMATE} setelah materi (paket, harga, foto) lengkap. Sebagian waktunya untuk verifikasi akun payment gateway, yang lamanya tergantung penyedia.`,
    },
    {
      q: 'Ada biaya per transaksi?',
      a: 'Dari kami tidak ada. Yang ada biaya payment gateway, dipotong otomatis oleh penyedia dari tiap pembayaran, besarnya tergantung metode bayar (QRIS misalnya sekitar 0,7%). Banyak travel memasukkan biaya ini ke harga paket.',
    },
  ],

  closing: {
    heading: 'Siap punya website travel yang **terima booking sendiri?**',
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
