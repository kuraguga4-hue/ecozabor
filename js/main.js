/* EcoZabor — поведение страницы
   1. Мобильное меню
   2. Шапка и индикатор прогресса
   3. Активный пункт навигации
   4. Появление блоков при скролле
   5. Копирование email */

(function () {
  'use strict';

  window.ecozaborReady = true;

  var header = document.getElementById('site-header');
  var nav = document.getElementById('site-nav');
  var toggle = document.querySelector('.nav-toggle');
  var progress = document.getElementById('progress');

  /* ---------- 1. Мобильное меню ---------- */
  function setMenu(open) {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    nav.classList.toggle('is-open', open);
  }

  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      setMenu(toggle.getAttribute('aria-expanded') !== 'true');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) setMenu(false);
    });
    document.addEventListener('keydown', function (e) {
      // Esc закрывает открытую подсказку термина
      if (e.key === 'Escape' && document.activeElement && document.activeElement.closest('.term')) {
        document.activeElement.blur();
      }
      if (e.key === 'Escape' && nav.classList.contains('is-open')) {
        setMenu(false);
        toggle.focus();
      }
    });
    var wide = window.matchMedia('(min-width: 921px)');
    var onWide = function (mq) { if (mq.matches) setMenu(false); };
    if (wide.addEventListener) wide.addEventListener('change', onWide);
    else if (wide.addListener) wide.addListener(onWide);
  }

  /* ---------- 2. Шапка и прогресс ---------- */
  var ticking = false;

  function onScroll() {
    var y = window.scrollY;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    header.classList.toggle('is-scrolled', y > 8);
    if (progress) progress.style.transform = 'scaleX(' + (max > 0 ? Math.min(y / max, 1) : 0) + ')';
    ticking = false;
  }

  window.addEventListener('scroll', function () {
    if (!ticking) {
      window.requestAnimationFrame(onScroll);
      ticking = true;
    }
  }, { passive: true });
  onScroll();

  /* ---------- 3. Активный пункт навигации ---------- */
  var links = {};
  document.querySelectorAll('.nav-list a[href^="#"]').forEach(function (a) {
    links[a.getAttribute('href').slice(1)] = a;
  });
  var tracked = document.querySelectorAll('section[data-nav]');

  function setActive(key) {
    Object.keys(links).forEach(function (k) {
      if (k === key) links[k].setAttribute('aria-current', 'true');
      else links[k].removeAttribute('aria-current');
    });
  }

  if ('IntersectionObserver' in window && tracked.length) {
    var visible = new Map();
    var navObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) visible.set(entry.target, entry.target.dataset.nav);
        else visible.delete(entry.target);
      });
      // Активна верхняя из секций, пересекающих полосу у верха экрана
      var top = null;
      visible.forEach(function (key, el) {
        if (!top || el.offsetTop < top.el.offsetTop) top = { el: el, key: key };
      });
      if (top) setActive(top.key);
      else if (window.scrollY < window.innerHeight * 0.5) setActive(null);
    }, { rootMargin: '-35% 0px -60% 0px' });

    tracked.forEach(function (s) { navObserver.observe(s); });
  }

  /* ---------- 4. Появление при скролле ---------- */
  var reveals = document.querySelectorAll('.reveal');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!('IntersectionObserver' in window) || reduce) {
    reveals.forEach(function (el) { el.classList.add('is-visible'); });
  } else {
    var revealObserver = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

    reveals.forEach(function (el) { revealObserver.observe(el); });
  }

  /* ---------- 5. Копирование email ---------- */
  var status = document.getElementById('copy-status');

  document.querySelectorAll('[data-copy]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var text = btn.getAttribute('data-copy');
      if (!btn.dataset.label) btn.dataset.label = btn.textContent;
      var done = function () {
        btn.textContent = 'скопировано';
        if (status) status.textContent = 'Адрес скопирован';
        clearTimeout(btn._timer);
        btn._timer = setTimeout(function () { btn.textContent = btn.dataset.label; }, 1800);
      };

      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(done, function () {});
      } else {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'absolute';
        ta.style.left = '-9999px';
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); done(); } catch (e) { /* пользователь скопирует вручную */ }
        document.body.removeChild(ta);
      }
    });
  });
})();
