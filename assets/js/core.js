/*
 * SORXTY — Çekirdek: yardımcılar, giriş perdesi, başlık, tema, sayaç, küçük efektler
 */
(function () {
  'use strict';

  const CFG = window.SORXTY_CONFIG || {};
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rand = (a, b) => a + Math.random() * (b - a);
  const prefersReduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pad2 = (n) => String(n).padStart(2, '0');
  const formatTime = (sec) => {
    if (!isFinite(sec) || sec < 0) return '0:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${pad2(s)}`;
  };
  const escapeHtml = (str) => String(str).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));

  const SX = (window.SX = {
    CFG, $, $$, clamp, rand, prefersReduced, formatTime, escapeHtml,
    state: {
      entered: false,
      bgPreset: 'network',
      theme: 'void',
      playing: false,
      bass: 0,
      energy: 0,
      spectrum: null,
      bpm: 142,
      beatOffset: 0,
      musicTime: 0,
      musicTimeAt: 0,
      palette: { a: [139, 156, 255], b: [94, 234, 212] }
    },
    onEnter: [],
    onTheme: []
  });

  /* ── Toast ─────────────────────────────────────────────── */
  let toastTimer = null;
  SX.toast = function (msg, ms = 2400) {
    const el = $('#toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), ms);
  };

  /* ── Panoya kopyalama ──────────────────────────────────── */
  SX.copy = async function (text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (_) {
      try {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
        document.body.appendChild(ta);
        ta.select();
        const ok = document.execCommand('copy');
        ta.remove();
        return ok;
      } catch (__) {
        return false;
      }
    }
  };

  /* ── Tema yönetimi ─────────────────────────────────────── */
  const THEMES = ['void', 'matrix', 'crimson', 'violet', 'ember'];

  function refreshPalette() {
    const cs = getComputedStyle(document.body);
    const parse = (val, fb) => {
      const parts = String(val).split(',').map((n) => parseInt(n.trim(), 10));
      return parts.length === 3 && parts.every((n) => !isNaN(n)) ? parts : fb;
    };
    SX.state.palette = {
      a: parse(cs.getPropertyValue('--accent-rgb'), [139, 156, 255]),
      b: parse(cs.getPropertyValue('--accent-2-rgb'), [94, 234, 212])
    };
  }

  SX.applyTheme = function (name, opts = {}) {
    if (!THEMES.includes(name)) name = 'void';
    SX.state.theme = name;
    if (name === 'void') document.body.removeAttribute('data-theme');
    else document.body.dataset.theme = name;
    try { localStorage.setItem('sorxty_theme', name); } catch (_) { /* yok */ }
    refreshPalette();
    SX.onTheme.forEach((fn) => { try { fn(name); } catch (_) { /* yok */ } });
    if (!opts.silent) SX.toast(`Tema: ${name === 'void' ? 'void (varsayılan)' : name}`);
  };

  SX.nextTheme = function () {
    const i = THEMES.indexOf(SX.state.theme);
    SX.applyTheme(THEMES[(i + 1) % THEMES.length]);
  };

  /* ── Arka plan presetleri ──────────────────────────────── */
  const PRESETS = ['network', 'stars', 'mist'];
  const PRESET_LABELS = { network: 'Takımyıldız Ağı', stars: 'Yıldız Tozu', mist: 'Sis' };
  const normalizePreset = (name) => (name === 'dna' ? 'network' : PRESETS.includes(name) ? name : 'network');

  SX.setBgPreset = function (name, opts = {}) {
    name = normalizePreset(String(name || '').toLowerCase());
    SX.state.bgPreset = name;
    try { localStorage.setItem('sorxty_bg', name); } catch (_) { /* yok */ }
    if (SX.bg) SX.bg.setPreset(name);
    if (!opts.silent) SX.toast(`Arka plan: ${PRESET_LABELS[name]}`);
  };

  SX.cycleBg = function () {
    const i = PRESETS.indexOf(SX.state.bgPreset);
    SX.setBgPreset(PRESETS[(i + 1) % PRESETS.length]);
  };

  /* ── Ziyaretçi sayacı ──────────────────────────────────── */
  function initVisitors() {
    const el = $('#visitorCount');
    if (!el) return;
    const base = Number(CFG.visitorBase) || 2120;
    let hits = 0;
    try {
      hits = parseInt(localStorage.getItem('sorxty_visits') || '0', 10) || 0;
      hits += 1;
      localStorage.setItem('sorxty_visits', String(hits));
    } catch (_) {
      hits = 1;
    }
    el.textContent = (base + hits).toLocaleString('en-US');
  }

  /* ── Başlık çözme animasyonu ───────────────────────────── */
  function initTitleDecode() {
    const el = $('#decodeTitle');
    if (!el) return;
    const target = el.getAttribute('data-original') || el.textContent.trim() || 'S O R X T Y';
    const chars = '0123456789!@#$%^&*<>~§±ΩΨ∑_';
    let timer = null;

    function decode() {
      if (prefersReduced()) { el.textContent = target; return; }
      clearInterval(timer);
      let it = 0;
      timer = setInterval(() => {
        el.textContent = target.split('').map((ch, i) => {
          if (ch === ' ') return ' ';
          if (i < it) return target[i];
          return chars[Math.floor(Math.random() * chars.length)];
        }).join('');
        if (it >= target.length) {
          clearInterval(timer);
          el.textContent = target;
        }
        it += 0.4;
      }, 34);
    }

    SX.triggerDecode = decode;
    el.addEventListener('mouseenter', decode);
  }

  /* ── Daktilo biyografisi ───────────────────────────────── */
  function initTypewriter() {
    const el = $('#twText');
    const phrases = (CFG.bio || []).filter(Boolean);
    if (!el || !phrases.length) return;

    let pi = 0;
    let ci = 0;
    let deleting = false;
    let timer = null;
    let started = false;

    function step() {
      if (!deleting) {
        ci += 1;
        el.textContent = phrases[pi].slice(0, ci);
        if (ci >= phrases[pi].length) {
          deleting = true;
          timer = setTimeout(step, 1900);
          return;
        }
        timer = setTimeout(step, 50 + Math.random() * 35);
      } else {
        ci -= 1;
        el.textContent = phrases[pi].slice(0, ci);
        if (ci <= 0) {
          deleting = false;
          pi = (pi + 1) % phrases.length;
          ci = 0;
          timer = setTimeout(step, 340);
          return;
        }
        timer = setTimeout(step, 26);
      }
    }

    function start() {
      if (started) return;
      started = true;
      if (prefersReduced()) {
        el.textContent = phrases[0];
        setInterval(() => {
          pi = (pi + 1) % phrases.length;
          el.textContent = phrases[pi];
        }, 4200);
        return;
      }
      pi = 0;
      ci = 0;
      deleting = false;
      el.textContent = '';
      timer = setTimeout(step, 600);
    }

    SX.onEnter.push(start);
  }

  /* ── Giriş perdesi ─────────────────────────────────────── */
  function initEntry() {
    const curtain = $('#entryCurtain');
    if (!curtain) return;

    const entryName = $('#entryName');
    const entryText = String(CFG.entryName || (entryName && entryName.textContent) || 'SORXTY').trim();
    if (entryName) {
      // Harf harf açılan isim (CSS: .entry-letter)
      entryName.textContent = '';
      entryName.setAttribute('aria-label', entryText);
      Array.from(entryText).forEach((ch, i) => {
        const letter = document.createElement('span');
        letter.className = 'entry-letter';
        letter.setAttribute('aria-hidden', 'true');
        letter.style.setProperty('--i', String(i));
        letter.textContent = ch === ' ' ? '\u00A0' : ch;
        entryName.appendChild(letter);
      });
    }
    // Fareyi takip eden yumuşak ışık
    curtain.addEventListener('pointermove', (e) => {
      const r = curtain.getBoundingClientRect();
      if (!r.width || !r.height) return;
      curtain.style.setProperty('--ex', `${(((e.clientX - r.left) / r.width) * 100).toFixed(1)}%`);
      curtain.style.setProperty('--ey', `${(((e.clientY - r.top) / r.height) * 100).toFixed(1)}%`);
    }, { passive: true });
    const footer = $('#footerBrand');
    if (footer) footer.textContent = `© ${new Date().getFullYear()} ${CFG.name || 'Sorxty'}`;

    const titleEl = $('#decodeTitle');
    if (titleEl && CFG.brand) {
      titleEl.textContent = CFG.brand;
      titleEl.setAttribute('data-original', CFG.brand);
      titleEl.setAttribute('aria-label', CFG.brand.replace(/\s+/g, ''));
    }
    if (CFG.brand) document.title = CFG.brand;

    let entering = false;

    function enter() {
      if (entering) return;
      entering = true;
      curtain.classList.add('fading');
      document.body.classList.remove('site-locked');
      document.body.classList.add('site-entered');
      SX.state.entered = true;
      setTimeout(() => { curtain.style.display = 'none'; }, 900);
      if (SX.triggerDecode) SX.triggerDecode();
      SX.onEnter.forEach((fn) => {
        try { fn(); } catch (err) { console.warn('[SORXTY] onEnter:', err); }
      });
    }

    curtain.addEventListener('click', enter);
    curtain.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        enter();
      }
    });
    window.addEventListener('keydown', (e) => {
      if (!entering && (e.key === 'Enter' || e.key === ' ') && !e.repeat) {
        const t = e.target;
        if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'BUTTON' || t.tagName === 'A')) return;
        e.preventDefault();
        enter();
      }
    });
  }

  /* ── Kart 3B eğimi ─────────────────────────────────────── */
  function initTilt() {
    const card = $('#profileCard');
    if (!card) return;
    if (prefersReduced() || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const MAX = 4.5;

    card.addEventListener('mousemove', (e) => {
      const r = card.getBoundingClientRect();
      const px = clamp(((e.clientX - r.left) / r.width) * 2 - 1, -1, 1);
      const py = clamp(((e.clientY - r.top) / r.height) * 2 - 1, -1, 1);
      card.style.transform =
        `perspective(1100px) rotateX(${(-py * MAX * 0.7).toFixed(2)}deg) rotateY(${(px * MAX).toFixed(2)}deg)`;
      card.style.setProperty('--mx', `${(((px + 1) / 2) * 100).toFixed(1)}%`);
      card.style.setProperty('--my', `${(((py + 1) / 2) * 100).toFixed(1)}%`);
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  }

  /* ── Sekme başlığı daktilosu ───────────────────────────── */
  function initTabTitle() {
    const base = CFG.brand || document.title || 'S O R X T Y';
    const alt = (CFG.discordUsername || CFG.name || 'sorxty').toLowerCase();
    let flip = false;
    setInterval(() => {
      if (document.hidden) return;
      flip = !flip;
      document.title = flip ? alt : base;
    }, 3200);
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) { flip = false; document.title = base; }
    });
  }

  /* ── Tıklama dalgası + teknoloji tıklaması ─────────────── */
  function initClickRipple() {
    const reduced = prefersReduced();
    window.addEventListener('click', (e) => {
      if (e.button !== 0 || e.defaultPrevented) return;
      const target = e.target;
      if (!(target instanceof Element)) return;
      if (target.closest('input, textarea, .entry-curtain, .ctx-menu')) return;

      if (!reduced) {
        const r = document.createElement('span');
        r.className = 'click-ripple';
        r.style.left = `${e.clientX}px`;
        r.style.top = `${e.clientY}px`;
        document.body.appendChild(r);
        setTimeout(() => r.remove(), 720);
      }

      if (target.closest('a, button, .profile-card, .terminal, .drawer, .overlay, .edge-handle, .music-dock, .site-footer, .projects-drawer, .skills-drawer')) return;
      if (SX.bg) SX.bg.ripple(e.clientX, e.clientY);
      const tech = SX.bg && SX.bg.hitTech(e.clientX, e.clientY);
      if (tech && SX.openTechModal) SX.openTechModal(tech);
    });
  }

  /* ── Konami kodu ───────────────────────────────────────── */
  function initKonami() {
    const seq = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
    let idx = 0;
    window.addEventListener('keydown', (e) => {
      const t = e.target;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA')) return;
      const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      if (key === seq[idx]) {
        idx += 1;
        if (idx === seq.length) {
          idx = 0;
          const on = document.body.classList.toggle('party');
          SX.toast(on ? '✦ Konami aktif — parti modu ✦' : 'Parti modu kapandı');
        }
      } else {
        idx = key === seq[0] ? 1 : 0;
      }
    });
  }

  /* ── Başlatma ──────────────────────────────────────────── */
  function boot() {
    let savedTheme = 'void';
    try { savedTheme = localStorage.getItem('sorxty_theme') || 'void'; } catch (_) { /* yok */ }
    SX.applyTheme(savedTheme, { silent: true });

    let savedBg = 'network';
    try {
      savedBg = localStorage.getItem('sorxty_bg') || 'network';
      const fixed = normalizePreset(String(savedBg).toLowerCase());
      if (fixed !== savedBg) localStorage.setItem('sorxty_bg', fixed);
      savedBg = fixed;
    } catch (_) { savedBg = 'network'; }
    SX.state.bgPreset = normalizePreset(savedBg);

    initEntry();
    initVisitors();
    initTitleDecode();
    initTypewriter();
    initTilt();
    initTabTitle();
    initClickRipple();
    initKonami();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
