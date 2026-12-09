/*
 * CTLP page script: WhatsApp buttons with a reference code and the sticky
 * bar.
 *
 * Plain JavaScript inlined into the page (CtlpPage.astro reads this file with
 * ?raw), because the page has to work on its own subdomain, where Astro's
 * /_astro/ bundles are not served. Settings come from the JSON block
 * #ctlp-config, written at build time from src/data/ctlp.ts.
 *
 * Click flow (PRD "Tombol WA, kode referensi, dan tracking"):
 *   1. event_id = crypto.randomUUID()
 *   2. ref_code = RS- + first 6 hex chars of event_id, upper case
 *   3. fbq('track', 'Contact', {...}, {eventID: event_id})
 *   4. POST the click to ricksite-leads (keepalive), waiting at most 1.5 s
 *   5. open wa.me with the code in the message
 * The code is made in the browser, so a slow or failed request never stops
 * the visitor from reaching WhatsApp.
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

  function waUrl(code) {
    var text = cfg.waMessage + ' (Kode: ' + code + ')';
    return 'https://wa.me/' + cfg.waNumber + '?text=' + encodeURIComponent(text);
  }

  /* ---------------------------------------------------------------------
   * Tracking
   * ------------------------------------------------------------------ */

  function trackPixel(eventId, code, cta) {
    try {
      if (typeof window.fbq === 'function') {
        window.fbq(
          'track',
          'Contact',
          { content_name: cfg.contentName, seg: cfg.seg, ref_code: code, cta: cta },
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
   * request finish even after the tab has moved on to WhatsApp, so the 1.5 s
   * limit only caps how long we wait, it never cancels the request.
   */
  function sendClick(eventId, code, cta) {
    if (!cfg.endpoint) return Promise.resolve();

    var body = new URLSearchParams({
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
      cta: cta,
      page_url: location.href,
      user_agent: navigator.userAgent,
    });

    var request;
    try {
      request = fetch(cfg.endpoint, {
        method: 'POST',
        body: body,
        keepalive: true,
        mode: 'cors',
        credentials: 'omit',
      }).catch(function () {});
    } catch (e) {
      return Promise.resolve();
    }

    var timeout = new Promise(function (resolve) {
      setTimeout(resolve, cfg.timeoutMs);
    });

    return Promise.race([request, timeout]);
  }

  /* ---------------------------------------------------------------------
   * WhatsApp buttons
   * ------------------------------------------------------------------ */

  var busy = false;

  function setBusy(btn, on) {
    if (on) btn.setAttribute('aria-busy', 'true');
    else btn.removeAttribute('aria-busy');
  }

  document.addEventListener('click', function (event) {
    var target = event.target;
    var btn = target && target.closest ? target.closest('[data-wa-cta]') : null;
    if (!btn) return;

    var cta = btn.getAttribute('data-wa-cta') || 'unknown';
    var eventId = uuid();
    var code = refCode(eventId);
    var url = waUrl(code);

    // Ctrl/Cmd/Shift/middle click: let the browser open its new tab or window
    // itself, with the coded link swapped in first. Nothing to wait for.
    var modified = event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
    if (modified) {
      btn.setAttribute('href', url);
      trackPixel(eventId, code, cta);
      tagClarity(code, cta);
      sendClick(eventId, code, cta);
      return;
    }

    event.preventDefault();
    if (busy) return;
    busy = true;
    setBusy(btn, true);

    trackPixel(eventId, code, cta);
    tagClarity(code, cta);

    sendClick(eventId, code, cta).then(function () {
      window.location.href = url;
      // On phones the WhatsApp app opens and this tab stays where it was.
      // Release the button so a second tap works.
      setTimeout(function () {
        busy = false;
        setBusy(btn, false);
      }, 1200);
    });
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
   * Sticky WhatsApp bar: hidden while the hero button or the closing CTA is
   * on screen, so two identical buttons never share the viewport
   * ------------------------------------------------------------------ */

  var bar = document.getElementById('c-sticky');
  var barLink = bar && bar.querySelector('a');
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
