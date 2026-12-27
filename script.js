(function () {
  'use strict';

  var root = document.documentElement;
  var body = document.body;
  var headerEl = document.getElementById('site-header');
  var progressBar = document.querySelector('.scroll-progress-bar');
  var langEnBtn = document.getElementById('lang-en');
  var langZhBtn = document.getElementById('lang-zh');
  var liveStatus = document.getElementById('live-status');
  var reducedMotionQuery = window.matchMedia
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : null;

  root.classList.add('js-enabled');

  function prefersReducedMotion() {
    return !!(reducedMotionQuery && reducedMotionQuery.matches);
  }

  /* 1. Language Switching & Persistence */
  var savedLang = null;
  try {
    savedLang = localStorage.getItem('huajian-lang');
  } catch (e) {}

  function applyLang(lang) {
    var nextLang = lang === 'zh' ? 'zh' : 'en';

    body.setAttribute('data-lang', nextLang);
    root.setAttribute('lang', nextLang === 'zh' ? 'zh-CN' : 'en');

    if (langEnBtn) {
      langEnBtn.classList.toggle('active', nextLang === 'en');
      langEnBtn.setAttribute('aria-pressed', String(nextLang === 'en'));
    }
    if (langZhBtn) {
      langZhBtn.classList.toggle('active', nextLang === 'zh');
      langZhBtn.setAttribute('aria-pressed', String(nextLang === 'zh'));
    }

    document.title =
      nextLang === 'zh'
        ? '姜华健 — 构建可落地的 AI Agent 系统'
        : 'Huajian Jiang — Building production AI agent systems';

    try {
      localStorage.setItem('huajian-lang', nextLang);
    } catch (e) {}
  }

  if (langEnBtn) {
    langEnBtn.addEventListener('click', function () {
      applyLang('en');
    });
  }
  if (langZhBtn) {
    langZhBtn.addEventListener('click', function () {
      applyLang('zh');
    });
  }

  applyLang(savedLang === 'zh' ? 'zh' : 'en');

  /* 2. Scroll Progress, Header Elevation & Deterministic Section Scroll-Spy */
  var navLinks = Array.prototype.slice.call(
    document.querySelectorAll('.primary-nav a[data-nav]')
  );
  var trackedSections = navLinks
    .map(function (link) {
      return document.getElementById(link.getAttribute('data-nav'));
    })
    .filter(Boolean);

  function setActiveNav(id) {
    navLinks.forEach(function (link) {
      var isMatch = link.getAttribute('data-nav') === id;
      link.classList.toggle('is-active', isMatch);
      if (isMatch) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  function updateActiveSection(scrollY) {
    if (!trackedSections.length) return;
    if (scrollY < 160) {
      setActiveNav('');
      return;
    }

    var docHeight = document.documentElement.scrollHeight;
    if (scrollY + window.innerHeight >= docHeight - 36) {
      setActiveNav(trackedSections[trackedSections.length - 1].id);
      return;
    }

    var headerHeight = headerEl ? headerEl.getBoundingClientRect().height : 72;
    var anchorLine = headerHeight + Math.min(140, window.innerHeight * 0.22);
    var activeId = '';

    trackedSections.forEach(function (sec) {
      var rect = sec.getBoundingClientRect();
      if (rect.top <= anchorLine) {
        activeId = sec.id;
      }
    });

    setActiveNav(activeId);
  }

  var scrollTicking = false;
  function updateScrollUI() {
    scrollTicking = false;
    var scrollY = window.scrollY || window.pageYOffset || 0;

    if (headerEl) {
      headerEl.classList.toggle('is-scrolled', scrollY > 12);
    }

    if (progressBar && !prefersReducedMotion()) {
      var docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      var progress = docHeight > 0 ? Math.min(1, Math.max(0, scrollY / docHeight)) : 0;
      progressBar.style.transform = 'scaleX(' + progress.toFixed(4) + ')';
    }

    updateActiveSection(scrollY);
  }

  window.addEventListener(
    'scroll',
    function () {
      if (!scrollTicking) {
        scrollTicking = true;
        window.requestAnimationFrame(updateScrollUI);
      }
    },
    { passive: true }
  );
  window.addEventListener('resize', updateScrollUI, { passive: true });
  updateScrollUI();

  /* 3. Subtle Pointer-Tracking Sheen on Fine-Pointer Desktop */
  var supportsHover =
    window.matchMedia &&
    window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  if (supportsHover && !prefersReducedMotion()) {
    var surfaces = document.querySelectorAll('.interactive-surface');
    surfaces.forEach(function (surface) {
      surface.addEventListener(
        'pointermove',
        function (e) {
          var rect = surface.getBoundingClientRect();
          surface.style.setProperty('--mx', e.clientX - rect.left + 'px');
          surface.style.setProperty('--my', e.clientY - rect.top + 'px');
        },
        { passive: true }
      );
    });
  }

  /* 4. Copy-to-Clipboard Helper for DOI & Email */
  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
    } catch (e) {}
    document.body.removeChild(ta);
  }

  var copyButtons = document.querySelectorAll('.copy-btn[data-copy]');
  copyButtons.forEach(function (btn) {
    var resetTimer = null;
    btn.addEventListener('click', function () {
      var text = btn.getAttribute('data-copy');
      if (!text) return;

      var done = function () {
        btn.classList.add('is-copied');
        if (liveStatus) {
          var isZh = body.getAttribute('data-lang') === 'zh';
          liveStatus.textContent = isZh ? '已复制到剪贴板：' + text : 'Copied to clipboard: ' + text;
        }
        window.clearTimeout(resetTimer);
        resetTimer = window.setTimeout(function () {
          btn.classList.remove('is-copied');
        }, 1800);
      };

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, function () {
          fallbackCopy(text);
          done();
        });
      } else {
        fallbackCopy(text);
        done();
      }
    });
  });
})();
