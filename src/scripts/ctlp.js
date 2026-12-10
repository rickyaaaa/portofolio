/*
 * CTLP page script: WhatsApp buttons with a reference code, the hero video
 * and the sticky bar.
 *
 * Plain JavaScript inlined into the page (CtlpPage.astro reads this file with
 * ?raw), because the page has to work on its own subdomain, where Astro's
 * /_astro/ bundles are not served. Settings come from the JSON block
 * #ctlp-config, written at build time from src/data/ctlp.ts.
 *
 * Click flow, the same for every button, in openWhatsApp(source):
 *   1. event_id = crypto.randomUUID(), ref_code = RS- + its first 6 hex chars
 *   2. fbq('track', 'AddToCart', {...}, {eventID: event_id}). AddToCart is the
 *      event the campaign optimises for. Purchase is never sent from here:
 *      ricksite-leads sends it through CAPI when a lead is closed.
 *   3. POST the click to ricksite-leads (keepalive, so it outlives the page)
 *   4. after WA_DELAY_MS, open wa.me with the ad name and code in the message
 * The code is made in the browser, and nothing above can throw or be waited
 * on, so a blocked Pixel or a dead endpoint never stops the visitor.
 */
(function () {
  'use strict';

  var cfgEl = document.getElementById('ctlp-config');
  if (!cfgEl) return;

  var cfg;
  try {
    cfg = JSON.parse(cfgEl.textContent || '{}');
  } catch (e) {
    return;
  }

  // Set in <head> from the ad name, before first paint.
  var variant = cfg.variants[document.documentElement.getAttribute('data-variant')] || cfg.variants.default;

  /* ---------------------------------------------------------------------
   * Attribution captured when the page opens
   * ------------------------------------------------------------------ */

  var UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];
  var STORE_KEY = 'ctlp_attr';

  function readStore() {
    try {
      return JSON.parse(sessionStorage.getItem(STORE_KEY) || '{}') || {};
    } catch (e) {
      return {};
    }
  }

  function writeStore(value) {
    try {
      sessionStorage.setItem(STORE_KEY, JSON.stringify(value));
    } catch (e) {
      /* private mode: the values below still work for this page view */
    }
  }

  var params = new URLSearchParams(location.search);
  var attr = readStore();

  // A landing that carries UTMs replaces the whole set, so a new ad click in
  // the same tab never mixes its campaign with the previous ad's content.
  if (UTM_KEYS.some(function (k) { return params.has(k); })) {
    UTM_KEYS.forEach(function (k) {
      attr[k] = params.get(k) || '';
    });
  }

  // fbclid with the time it was first seen: that is the creation time Meta
  // expects inside a hand-built fbc value.
  var fbclid = params.get('fbclid');
  if (fbclid && fbclid !== attr.fbclid) {
    attr.fbclid = fbclid;
    attr.fbclid_at = Date.now();
  }

  writeStore(attr);

  function cookie(name) {
    var m = document.cookie.match(new RegExp('(?:^|; )' + name + '=([^;]*)'));
    return m ? decodeURIComponent(m[1]) : '';
  }

  /** _fbc cookie, or fb.1.<timestamp>.<fbclid> when the Pixel has not set it (yet). */
  function fbc() {
    var fromCookie = cookie('_fbc');
    if (fromCookie) return fromCookie;
    return attr.fbclid ? 'fb.1.' + (attr.fbclid_at || Date.now()) + '.' + attr.fbclid : '';
  }

  /* ---------------------------------------------------------------------
   * IDs
   * ------------------------------------------------------------------ */

  function uuid() {
    if (window.crypto && typeof crypto.randomUUID === 'function') return crypto.randomUUID();
    // Fallback for browsers without randomUUID: RFC 4122 v4 from getRandomValues.
    var b = crypto.getRandomValues(new Uint8Array(16));
    b[6] = (b[6] & 0x0f) | 0x40;
    b[8] = (b[8] & 0x3f) | 0x80;
    var h = Array.prototype.map.call(b, function (x) { return ('0' + x.toString(16)).slice(-2); }).join('');
    return h.slice(0, 8) + '-' + h.slice(8, 12) + '-' + h.slice(12, 16) + '-' + h.slice(16, 20) + '-' + h.slice(20);
  }

  function refCode(eventId) {
    return cfg.refPrefix + eventId.replace(/-/g, '').slice(0, 6).toUpperCase();
  }

  /** Ad name from utm_content; what the (Ref: ...) line in the chat shows. */
  function adName() {
    return attr.utm_content || 'organik';
  }

  function waUrl(code) {
    var text = variant.waMessage + '\n(Ref: ' + adName() + ')\n(Kode: ' + code + ')';
    return 'https://wa.me/' + cfg.waNumber + '?text=' + encodeURIComponent(text);
  }

  /* ---------------------------------------------------------------------
   * Tracking
   * ------------------------------------------------------------------ */

  function trackPixel(eventId, source) {
    try {
      if (typeof window.fbq === 'function') {
        window.fbq(
          'track',
          'AddToCart',
          {
            content_name: variant.contentName,
            value: variant.value,
            currency: 'IDR',
            utm_content: adName(),
            button: source,
          },
          { eventID: eventId }
        );
      }
    } catch (e) {
      /* tracking must never block the visitor */
    }
  }

  function tagClarity(code, cta) {
    try {
      if (typeof window.clarity === 'function') {
        window.clarity('set', 'ref_code', code);
        window.clarity('set', 'wa_cta', cta);
        window.clarity('event', 'wa_click');
      }
    } catch (e) {
      /* same */
    }
  }

  /**
   * POST the click. Sent as form fields, which makes it a CORS "simple
   * request": no preflight round trip before the real one. keepalive lets the
   * request finish after the tab has moved on to WhatsApp, so nobody waits
   * for the answer.
   */
  function sendClick(eventId, code, source) {
    if (!cfg.endpoint) return;
    try {
      fetch(cfg.endpoint, {
        method: 'POST',
        body: new URLSearchParams({
          event_id: eventId,
          ref_code: code,
          fbp: cookie('_fbp'),
          fbc: fbc(),
          utm_source: attr.utm_source || '',
          utm_medium: attr.utm_medium || '',
          utm_campaign: attr.utm_campaign || '',
          utm_content: attr.utm_content || '',
          utm_term: attr.utm_term || '',
          seg: cfg.seg,
          cta: source,
          page_url: location.href,
          user_agent: navigator.userAgent,
        }),
        keepalive: true,
        mode: 'cors',
        credentials: 'omit',
      }).catch(function () {});
    } catch (e) {
      /* same */
    }
  }

  /* ---------------------------------------------------------------------
   * WhatsApp buttons
   * ------------------------------------------------------------------ */

  var busy = false;

  function setBusy(btn, on) {
    if (on) btn.setAttribute('aria-busy', 'true');
    else btn.removeAttribute('aria-busy');
  }

  /**
   * The only way to WhatsApp on this page. `source` is the button's
   * data-wa-cta: header, hero, solution, closing, footer, sticky, ...
   */
  function openWhatsApp(source) {
    var eventId = uuid();
    var code = refCode(eventId);

    trackPixel(eventId, source);
    tagClarity(code, source);
    // TODO: if clicks ever move to https://leads.ricksitestudio.com/api/clicks,
    // change CLICK_ENDPOINT_URL in src/data/ctlp.ts. Same fields, same code.
    sendClick(eventId, code, source);

    // A short head start for the Pixel request before the page is left.
    setTimeout(function () {
      window.location.href = waUrl(code);
    }, cfg.delayMs);
  }

  document.addEventListener('click', function (event) {
    var target = event.target;
    var btn = target && target.closest ? target.closest('[data-wa-cta]') : null;
    if (!btn || busy) return;

    busy = true;
    setBusy(btn, true);
    openWhatsApp(btn.getAttribute('data-wa-cta') || 'unknown');

    // On phones the WhatsApp app opens and this tab stays where it was.
    // Release the button so a second tap works.
    setTimeout(function () {
      busy = false;
      setBusy(btn, false);
    }, cfg.delayMs + 1200);
  });

  // Coming back with the Back button restores the page from the bfcache with
  // the button still spinning. Reset it.
  window.addEventListener('pageshow', function () {
    busy = false;
    document.querySelectorAll('[data-wa-cta][aria-busy]').forEach(function (b) {
      setBusy(b, false);
    });
  });

  /* ---------------------------------------------------------------------
   * Hero video: swap the thumbnail for the YouTube player on tap
   * ------------------------------------------------------------------ */

  var play = document.querySelector('[data-video-id]');
  if (play) {
    play.addEventListener('click', function () {
      var frame = document.createElement('iframe');
      frame.src =
        'https://www.youtube-nocookie.com/embed/' +
        encodeURIComponent(play.getAttribute('data-video-id')) +
        '?autoplay=1&rel=0&playsinline=1';
      frame.title = 'Video: cara kerja website travel dengan booking system';
      frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      frame.allowFullscreen = true;
      // YouTube refuses to play without a referrer.
      frame.referrerPolicy = 'strict-origin-when-cross-origin';
      play.replaceWith(frame);
      frame.focus();
      try {
        if (typeof window.clarity === 'function') window.clarity('event', 'video_play');
      } catch (e) {
        /* same */
      }
    });
  }

  /* ---------------------------------------------------------------------
   * Sticky WhatsApp bar: hidden while the hero button or the closing CTA is
   * on screen, so two identical buttons never share the viewport
   * ------------------------------------------------------------------ */

  var bar = document.getElementById('c-sticky');
  var barLink = bar && bar.querySelector('button');
  var watched = Array.prototype.slice.call(document.querySelectorAll('[data-sticky-hide]'));

  function showBar(show) {
    if (!bar || !barLink) return;
    bar.setAttribute('data-visible', String(show));
    barLink.tabIndex = show ? 0 : -1;
    if (show) bar.removeAttribute('inert');
    else bar.setAttribute('inert', '');
  }

  if (bar && watched.length && 'IntersectionObserver' in window) {
    var inView = new Map();
    watched.forEach(function (el, i) {
      // The first watched element is the hero button, visible on load.
      inView.set(el, i === 0);
    });

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        inView.set(entry.target, entry.isIntersecting);
      });
      var anyVisible = false;
      inView.forEach(function (v) {
        if (v) anyVisible = true;
      });
      showBar(!anyVisible);
    });

    watched.forEach(function (el) {
      io.observe(el);
    });
  } else {
    showBar(true);
  }
})();
