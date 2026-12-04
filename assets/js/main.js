/* ==========================================================================
   يور كير (URC) — main.js
   Vanilla JS, no dependencies. Progressive enhancement only:
   every page keeps working with JavaScript disabled.
   ========================================================================== */
(function () {
  'use strict';

  var URC = {
    phoneDisplay: '0554037360',
    phoneIntl: '966554037360',
    whatsapp: 'https://wa.me/966554037360'
  };
  window.URC = URC;

  /* ---------------- Header shadow ---------------- */
  var header = document.querySelector('.header');
  if (header) {
    var onScroll = function () {
      if (window.scrollY > 8) header.classList.add('is-stuck');
      else header.classList.remove('is-stuck');
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---------------- Mobile drawer ---------------- */
  var drawer = document.querySelector('.drawer');
  var openBtn = document.querySelector('[data-drawer-open]');
  if (drawer && openBtn) {
    var lastFocus = null;
    var openDrawer = function () {
      lastFocus = document.activeElement;
      drawer.setAttribute('open', '');
      document.body.style.overflow = 'hidden';
      var first = drawer.querySelector('a, button');
      if (first) first.focus();
    };
    var closeDrawer = function () {
      drawer.removeAttribute('open');
      document.body.style.overflow = '';
      if (lastFocus) lastFocus.focus();
    };
    openBtn.addEventListener('click', openDrawer);
    drawer.addEventListener('click', function (e) {
      if (e.target.closest('[data-drawer-close]')) closeDrawer();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && drawer.hasAttribute('open')) closeDrawer();
    });
  }

  /* ---------------- FAQ: one open per group ---------------- */
  document.querySelectorAll('.faq').forEach(function (group) {
    group.addEventListener('toggle', function (e) {
      var item = e.target;
      if (item.tagName !== 'DETAILS' || !item.open) return;
      group.querySelectorAll('details[open]').forEach(function (other) {
        if (other !== item) other.open = false;
      });
    }, true);
  });

  /* ---------------- Reviews rail ---------------- */
  document.querySelectorAll('[data-rail]').forEach(function (rail) {
    var nav = rail.parentElement.querySelector('.reviews__nav');
    if (!nav) return;
    var step = function () {
      var card = rail.querySelector('.review');
      return card ? card.getBoundingClientRect().width + 16 : 320;
    };
    nav.querySelectorAll('[data-rail-dir]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var dir = btn.getAttribute('data-rail-dir') === 'next' ? -1 : 1;
        rail.scrollBy({ left: dir * step(), behavior: 'smooth' });
      });
    });
  });

  /* ---------------- Lightbox for review screenshots ---------------- */
  var lightbox = document.querySelector('.lightbox');
  if (lightbox) {
    var lbImg = lightbox.querySelector('img');
    var lbClose = lightbox.querySelector('.lightbox__close');
    var closeLb = function () {
      lightbox.removeAttribute('open');
      document.body.style.overflow = '';
    };
    document.addEventListener('click', function (e) {
      var trigger = e.target.closest('[data-lightbox]');
      if (trigger) {
        e.preventDefault();
        lbImg.src = trigger.getAttribute('data-lightbox');
        lbImg.alt = trigger.getAttribute('data-lightbox-alt') || 'تقييم عميل';
        lightbox.setAttribute('open', '');
        document.body.style.overflow = 'hidden';
        lbClose.focus();
        return;
      }
      if (e.target === lightbox) closeLb();
    });
    lbClose.addEventListener('click', closeLb);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && lightbox.hasAttribute('open')) closeLb();
    });
  }

  /* ---------------- Reveal on scroll ---------------- */
  var revealables = document.querySelectorAll('[data-reveal]');
  if (revealables.length) {
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in');
            io.unobserve(entry.target);
          }
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
      revealables.forEach(function (el, i) {
        el.style.transitionDelay = Math.min(i % 4, 3) * 60 + 'ms';
        io.observe(el);
      });
    } else {
      revealables.forEach(function (el) { el.classList.add('is-in'); });
    }
  }

  /* ---------------- Back to top ---------------- */
  var toTop = document.querySelector('.to-top');
  if (toTop) {
    window.addEventListener('scroll', function () {
      toTop.classList.toggle('is-visible', window.scrollY > 700);
    }, { passive: true });
    toTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ---------------- Booking / contact forms ---------------- */
  var normalizePhone = function (raw) {
    return String(raw || '').replace(/[^\d+]/g, '').replace(/^\+/, '');
  };
  var isSaudiPhone = function (value) {
    var v = normalizePhone(value);
    if (/^9665\d{8}$/.test(v)) return true;
    if (/^05\d{8}$/.test(v)) return true;
    if (/^5\d{8}$/.test(v)) return true;
    return false;
  };
  var toIntl = function (value) {
    var v = normalizePhone(value);
    if (/^9665\d{8}$/.test(v)) return v;
    if (/^05\d{8}$/.test(v)) return '966' + v.slice(1);
    if (/^5\d{8}$/.test(v)) return '966' + v;
    return v;
  };

  document.querySelectorAll('form[data-book-form]').forEach(function (form) {
    var success = form.querySelector('.form__success');
    var waHref = form.querySelector('[data-form-whatsapp]');
    var serviceField = form.querySelector('[name="service"]');

    var markInvalid = function (field, invalid) {
      field.classList.toggle('is-invalid', invalid);
      var input = field.querySelector('input, select, textarea');
      if (input) input.setAttribute('aria-invalid', invalid ? 'true' : 'false');
    };

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var phoneField = form.querySelector('[name="phone"]');
      var nameField = form.querySelector('[name="name"]');
      var areaField = form.querySelector('[name="area"]');
      var noteField = form.querySelector('[name="note"]');
      var phoneWrap = phoneField ? phoneField.closest('.field') : null;

      var ok = true;
      if (!phoneField || !isSaudiPhone(phoneField.value)) {
        if (phoneWrap) markInvalid(phoneWrap, true);
        ok = false;
      } else if (phoneWrap) {
        markInvalid(phoneWrap, false);
      }
      if (!ok) {
        if (phoneField) phoneField.focus();
        return;
      }

      var service = serviceField && serviceField.value ? serviceField.value : (form.getAttribute('data-service') || 'استشارة رعاية منزلية');
      var lines = [
        'السلام عليكم، أرغب في حجز خدمة عبر موقع يور كير:',
        '• الخدمة: ' + service
      ];
      if (nameField && nameField.value.trim()) lines.push('• الاسم: ' + nameField.value.trim());
      lines.push('• الجوال: ' + phoneField.value.trim());
      if (areaField && areaField.value.trim()) lines.push('• الحي / المدينة: ' + areaField.value.trim());
      if (noteField && noteField.value.trim()) lines.push('• ملاحظات: ' + noteField.value.trim());
      lines.push('— أُرسل هذا الطلب من الموقع.');

      var url = URC.whatsapp + '?text=' + encodeURIComponent(lines.join('\n'));
      if (waHref) waHref.setAttribute('href', url);
      window.open(url, '_blank', 'noopener');

      if (success) {
        success.classList.add('is-visible');
        success.setAttribute('tabindex', '-1');
        success.focus();
      }
      form.reset();
    });

    form.querySelectorAll('input, select, textarea').forEach(function (input) {
      input.addEventListener('input', function () {
        var wrap = input.closest('.field');
        if (wrap && wrap.classList.contains('is-invalid')) markInvalid(wrap, false);
      });
    });
  });

  /* ---------------- Footer year ---------------- */
  document.querySelectorAll('[data-year]').forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });

  /* ---------------- Smooth in-page anchors with sticky offset ---------------- */
  document.querySelectorAll('a[href^="#"]:not([href="#"])').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href').slice(1);
      var target = document.getElementById(id);
      if (!target) return;
      e.preventDefault();
      var top = target.getBoundingClientRect().top + window.scrollY - 90;
      window.scrollTo({ top: top, behavior: 'smooth' });
      if (history.replaceState) history.replaceState(null, '', '#' + id);
    });
  });
})();

/* ==========================================================================
   Content protection (owner request):
   - blocks the usual DevTools / view-source shortcuts
   - blocks the right-click menu EXCEPT where copying must keep working
     (phone numbers, WhatsApp/tel links, form fields, [data-allow-copy])
   - never touches selection, copy, keyboard access, or form submission
   ========================================================================== */
(function () {
  'use strict';
  try {
    var COPYABLE = 'a[href^="tel:"], a[href*="wa.me"], a[href^="mailto:"], input, textarea, select, ' +
                   '[contenteditable="true"], [data-allow-copy], .mono-num, .header__phone, .footer__links a';

    var isCopyable = function (el) {
      return !!(el && el.closest && el.closest(COPYABLE));
    };

    document.addEventListener('contextmenu', function (e) {
      if (isCopyable(e.target)) return;      // right-click stays available for copying numbers
      e.preventDefault();
    }, true);

    document.addEventListener('dragstart', function (e) {
      if (e.target && e.target.tagName === 'IMG' && !e.target.closest('[data-lightbox]')) {
        e.preventDefault();
      }
    }, true);

    var isMac = /Mac|iPhone|iPad|iPod/.test(navigator.platform || navigator.userAgent || '');
    document.addEventListener('keydown', function (e) {
      var key = (e.key || '').toLowerCase();
      // F12
      if (key === 'f12') { e.preventDefault(); return; }
      // Ctrl+Shift+I / J / C / K  and  Cmd+Opt+I / J / C / K
      var mod = isMac ? e.metaKey && e.altKey : e.ctrlKey && e.shiftKey;
      if (mod && ['i', 'j', 'c', 'k'].indexOf(key) !== -1) { e.preventDefault(); return; }
      // View source: Ctrl+U / Cmd+U
      if ((isMac ? e.metaKey : e.ctrlKey) && key === 'u' && !e.shiftKey) { e.preventDefault(); }
    }, true);

    // Best-effort: stop the page from being framed by other sites
    try {
      if (window.top !== window.self) {
        document.documentElement.style.visibility = 'hidden';
      }
    } catch (err) { /* cross-origin frame: ignore */ }
  } catch (err) { /* unsupported browser: ignore silently */ }
})();

/* ---------------- Blog category filter ---------------- */
(function () {
  'use strict';
  document.querySelectorAll('.chips-filter').forEach(function (group) {
    var cards = document.querySelectorAll('#posts .post-card');
    if (!cards.length) return;
    group.addEventListener('click', function (e) {
      var btn = e.target.closest('button[data-filter]');
      if (!btn) return;
      var f = btn.getAttribute('data-filter');
      group.querySelectorAll('button[data-filter]').forEach(function (b) {
        b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
      });
      cards.forEach(function (c) {
        c.hidden = !(f === 'all' || c.getAttribute('data-cat') === f);
      });
    });
  });
})();
