/**
 * ŞENOĞLU HUKUK BÜROSU
 * script.js
 *
 * İçerik:
 *  1. Yardımcı fonksiyonlar
 *  2. Navigasyon — sticky scroll gölgesi + smooth scroll
 *  3. Hamburger mobil menü
 *  4. Scroll Reveal (IntersectionObserver)
 *  5. Hero istatistik sayaç animasyonu
 *  6. İletişim formu — validasyon + submit simülasyonu
 *  7. Aktif nav linki güncelleme
 */

'use strict';

/* ================================================
   1. YARDIMCI FONKSİYONLAR
================================================ */

/**
 * prefers-reduced-motion tercihini kontrol eder.
 * @returns {boolean}
 */
function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Belirtilen süre kadar bekler (Promise tabanlı).
 * @param {number} ms
 * @returns {Promise<void>}
 */
function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/* ================================================
   2. NAVİGASYON — Sticky Scroll Gölgesi + Smooth Scroll
================================================ */

(function initNavScroll() {
  const header = document.getElementById('site-header');
  if (!header) return;

  let ticking = false;

  function onScroll() {
    if (!ticking) {
      window.requestAnimationFrame(function () {
        if (window.scrollY > 8) {
          header.classList.add('is-scrolled');
        } else {
          header.classList.remove('is-scrolled');
        }
        ticking = false;
      });
      ticking = true;
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });

  // Smooth scroll: tüm # bağlantıları için
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      const href = this.getAttribute('href');
      if (href === '#') return;

      const target = document.querySelector(href);
      if (!target) return;

      e.preventDefault();

      const headerHeight = header.offsetHeight;
      const targetPosition =
        target.getBoundingClientRect().top + window.scrollY - headerHeight;

      if (prefersReducedMotion()) {
        window.scrollTo(0, targetPosition);
      } else {
        window.scrollTo({
          top: targetPosition,
          behavior: 'smooth',
        });
      }
    });
  });
})();

/* ================================================
   3. HAMBURGEr MOBİL MENÜ
================================================ */

(function initMobileMenu() {
  const hamburger   = document.getElementById('hamburger');
  const mobileMenu  = document.getElementById('mobile-menu');
  const overlay     = document.getElementById('mobile-overlay');
  const closeBtn    = document.getElementById('mobile-close');
  const mobileLinks = document.querySelectorAll('.mobile-nav-link, .mobile-cta');

  if (!hamburger || !mobileMenu) return;

  function openMenu() {
    mobileMenu.classList.add('is-open');
    hamburger.setAttribute('aria-expanded', 'true');
    hamburger.setAttribute('aria-label', 'Menüyü kapat');
    document.body.style.overflow = 'hidden';
    // Kapatma düğmesine odaklan
    if (closeBtn) closeBtn.focus();
  }

  function closeMenu() {
    mobileMenu.classList.remove('is-open');
    hamburger.setAttribute('aria-expanded', 'false');
    hamburger.setAttribute('aria-label', 'Menüyü aç');
    document.body.style.overflow = '';
    hamburger.focus();
  }

  hamburger.addEventListener('click', openMenu);

  if (closeBtn) {
    closeBtn.addEventListener('click', closeMenu);
  }

  if (overlay) {
    overlay.addEventListener('click', closeMenu);
  }

  // Mobil nav linklerine tıklandığında menüyü kapat
  mobileLinks.forEach(function (link) {
    link.addEventListener('click', closeMenu);
  });

  // Escape tuşuyla kapat
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && mobileMenu.classList.contains('is-open')) {
      closeMenu();
    }
  });

  // Pencere genişliği değişince menüyü kapat
  window.addEventListener('resize', function () {
    if (window.innerWidth > 1024 && mobileMenu.classList.contains('is-open')) {
      closeMenu();
    }
  });
})();

/* ================================================
   4. SCROLL REVEAL (IntersectionObserver)
================================================ */

(function initScrollReveal() {
  // prefers-reduced-motion aktifse tüm elemanları hemen göster
  if (prefersReducedMotion()) {
    document.querySelectorAll('.reveal').forEach(function (el) {
      el.classList.add('is-visible');
    });
    return;
  }

  const revealObserver = new IntersectionObserver(
    function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          // Bir kez görününce gözlemlemeyi bırak
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.15,
      rootMargin: '0px 0px -40px 0px',
    }
  );

  document.querySelectorAll('.reveal').forEach(function (el) {
    revealObserver.observe(el);
  });
})();

/* ================================================
   5. HERO İSTATİSTİK SAYAÇ ANİMASYONU
================================================ */

(function initCounterAnimation() {
  const counterEls = document.querySelectorAll('.hero-stat-number[data-target]');
  if (!counterEls.length) return;

  /**
   * Sayaç animasyonunu çalıştırır.
   * @param {HTMLElement} el
   */
  function animateCounter(el) {
    const target = parseInt(el.getAttribute('data-target'), 10);
    const suffix = el.getAttribute('data-suffix') || '';
    const duration = 1500; // ms
    const startTime = performance.now();

    // prefers-reduced-motion: direkt hedef değeri yaz
    if (prefersReducedMotion()) {
      el.textContent = target + suffix;
      return;
    }

    function easeOut(t) {
      return 1 - Math.pow(1 - t, 3);
    }

    function step(currentTime) {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easedProgress = easeOut(progress);
      const current = Math.round(easedProgress * target);

      el.textContent = current + suffix;

      if (progress < 1) {
        requestAnimationFrame(step);
      }
    }

    requestAnimationFrame(step);
  }

  // Elemanlar görünür alana girince sayacı başlat (bir kez)
  const counterObserver = new IntersectionObserver(
    function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 }
  );

  counterEls.forEach(function (el) {
    counterObserver.observe(el);
  });
})();

/* ================================================
   6. İLETİŞİM FORMU — Validasyon + Submit Simülasyonu
================================================ */

(function initContactForm() {
  const form       = document.getElementById('contact-form');
  const submitBtn  = document.getElementById('submit-btn');
  const successBox = document.getElementById('form-success');

  if (!form) return;

  /* --- Yardımcı: hata mesajı göster/gizle --- */
  function showError(inputId, message) {
    const input = document.getElementById(inputId);
    const errorEl = document.getElementById(inputId + '-error');
    if (input) input.classList.add('has-error');
    if (errorEl) errorEl.textContent = message;
  }

  function clearError(inputId) {
    const input = document.getElementById(inputId);
    const errorEl = document.getElementById(inputId + '-error');
    if (input) input.classList.remove('has-error');
    if (errorEl) errorEl.textContent = '';
  }

  /* --- E-posta format kontrolü --- */
  function isValidEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
  }

  /* --- Tüm alanları doğrula, hata varsa false döndür --- */
  function validateForm() {
    let isValid = true;

    // Ad Soyad
    const fullName = document.getElementById('full-name');
    if (!fullName || !fullName.value.trim()) {
      showError('full-name', 'Ad soyad alanı zorunludur.');
      isValid = false;
    } else {
      clearError('full-name');
    }

    // E-posta
    const email = document.getElementById('email');
    if (!email || !email.value.trim()) {
      showError('email', 'E-posta alanı zorunludur.');
      isValid = false;
    } else if (!isValidEmail(email.value)) {
      showError('email', 'Geçerli bir e-posta adresi giriniz.');
      isValid = false;
    } else {
      clearError('email');
    }

    // Hukuki konu
    const subject = document.getElementById('subject');
    if (!subject || !subject.value) {
      showError('subject', 'Lütfen bir konu seçiniz.');
      isValid = false;
    } else {
      clearError('subject');
    }

    // Mesaj
    const message = document.getElementById('message');
    if (!message || !message.value.trim()) {
      showError('message', 'Mesaj alanı zorunludur.');
      isValid = false;
    } else {
      clearError('message');
    }

    // KVKK
    const kvkk = document.getElementById('kvkk');
    if (!kvkk || !kvkk.checked) {
      showError('kvkk', 'Aydınlatma Metni\'ni kabul etmeniz gerekmektedir.');
      isValid = false;
    } else {
      clearError('kvkk');
    }

    return isValid;
  }

  /* --- Anlık validasyon: alan odaktan çıkınca --- */
  ['full-name', 'email', 'subject', 'message'].forEach(function (id) {
    const input = document.getElementById(id);
    if (!input) return;

    input.addEventListener('blur', function () {
      // Alanı sadece doldurulmuşsa temizle
      if (id === 'email' && this.value.trim()) {
        if (!isValidEmail(this.value)) {
          showError('email', 'Geçerli bir e-posta adresi giriniz.');
        } else {
          clearError('email');
        }
      } else if (this.value.trim() || (this.tagName === 'SELECT' && this.value)) {
        clearError(id);
      }
    });

    input.addEventListener('input', function () {
      // Hata mesajı varken yazılırsa temizle
      const errorEl = document.getElementById(id + '-error');
      if (errorEl && errorEl.textContent) {
        clearError(id);
      }
    });
  });

  const kvkkInput = document.getElementById('kvkk');
  if (kvkkInput) {
    kvkkInput.addEventListener('change', function () {
      if (this.checked) clearError('kvkk');
    });
  }

  /* --- Form submit --- */
  form.addEventListener('submit', async function (e) {
    e.preventDefault();

    // Başarı mesajını gizle (yeniden gönderim durumunda)
    if (successBox) successBox.hidden = true;

    if (!validateForm()) {
      // İlk hatalı alana odaklan
      const firstError = form.querySelector('.has-error');
      if (firstError) firstError.focus();
      return;
    }

    // Gönderiliyor durumu
    submitBtn.disabled = true;
    submitBtn.textContent = 'Gönderiliyor...';

    // 500ms gecikme simülasyonu
    await delay(500);

    // Başarı mesajı göster
    submitBtn.disabled = false;
    submitBtn.textContent = 'Gönder';

    if (successBox) {
      successBox.hidden = false;
      successBox.focus();
    }

    // Formu sıfırla
    form.reset();
  });
})();

/* ================================================
   7. AKTİF NAV LİNKİ GÜNCELLEME (IntersectionObserver)
================================================ */

(function initActiveNav() {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');

  if (!sections.length || !navLinks.length) return;

  const sectionObserver = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute('id');

          navLinks.forEach(function (link) {
            link.classList.remove('is-active');
            if (link.getAttribute('href') === '#' + id) {
              link.classList.add('is-active');
            }
          });
        }
      });
    },
    {
      threshold: 0.4,
      rootMargin: '-72px 0px 0px 0px',
    }
  );

  sections.forEach(function (section) {
    sectionObserver.observe(section);
  });
})();
