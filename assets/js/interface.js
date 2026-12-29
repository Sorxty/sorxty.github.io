/*
 * SORXTY — Arayüz: sosyal çubuk, teknoloji penceresi, dış bağlantı onayı,
 * sağ tık menüsü.
 */
(function () {
  'use strict';

  const SX = window.SX;
  if (!SX) return;
  const { CFG, $, escapeHtml } = SX;

  const username = CFG.discordUsername || 'sorxty';

  /* ── Sosyal ikon çubuğu ────────────────────────────────── */
  function buildSocialDock() {
    const dock = $('#socialDock');
    if (!dock) return;
    dock.innerHTML = '';

    SX.social.defs.forEach((def) => {
      const url = SX.social.resolve(def.key);
      let node;

      if (url) {
        node = document.createElement('a');
        node.href = url;
        node.target = '_blank';
        node.rel = 'noopener noreferrer';
        node.dataset.external = '';
        node.title = def.label;
      } else {
        node = document.createElement('button');
        node.type = 'button';
        node.title = def.key === 'discord'
          ? `Discord: ${username} (kopyalamak için tıkla)`
          : `${def.label} — bağlantı henüz eklenmedi`;
        node.addEventListener('click', async () => {
          if (def.key === 'discord') {
            const ok = await SX.copy(username);
            SX.toast(ok ? `Discord kullanıcı adı kopyalandı: ${username}` : `Discord: ${username}`);
          } else {
            SX.toast(`${def.label} bağlantısı henüz eklenmedi`);
          }
        });
      }

      node.className = `social-btn social-${def.key}${url ? '' : ' is-unlinked'}`;
      node.setAttribute('aria-label', def.label);
      node.innerHTML = SX.social.icon(def.icon);
      node.addEventListener('click', () => {
        node.classList.add('btn-clicked');
        setTimeout(() => node.classList.remove('btn-clicked'), 480);
      });
      dock.appendChild(node);
    });

    // Terminal düğmesi
    const tbtn = document.createElement('button');
    tbtn.type = 'button';
    tbtn.id = 'terminalToggleBtn';
    tbtn.className = 'social-btn social-terminal';
    tbtn.title = 'Terminali aç / kapat';
    tbtn.setAttribute('aria-label', 'Terminal');
    tbtn.innerHTML = SX.social.icon('ic-terminal');
    tbtn.addEventListener('click', () => {
      if (SX.terminal) SX.terminal.toggle();
      tbtn.classList.add('btn-clicked');
      setTimeout(() => tbtn.classList.remove('btn-clicked'), 480);
    });
    dock.appendChild(tbtn);
  }

  /* ── Teknoloji detay penceresi ─────────────────────────── */
  function openTechModal(tech) {
    const modal = $('#techModal');
    if (!modal || !tech) return;
    const title = $('#techTitle');
    const desc = $('#techDesc');
    const tags = $('#techTags');
    const dot = $('#techDot');
    if (title) title.textContent = tech.name || 'Teknoloji';
    if (desc) desc.textContent = tech.desc || '';
    if (tags) {
      tags.innerHTML = (tech.tags || [])
        .map((t) => `<span class="tech-tag">${escapeHtml(t)}</span>`).join('');
    }
    if (dot) {
      const c = tech.color || 'var(--accent)';
      dot.style.background = c;
      dot.style.boxShadow = `0 0 12px ${c}`;
    }
    modal.classList.remove('hidden');
  }

  function closeTechModal() {
    const modal = $('#techModal');
    if (modal) modal.classList.add('hidden');
  }

  SX.openTechModal = openTechModal;

  /* ── Dış bağlantı onayı ────────────────────────────────── */
  let pendingUrl = '';

  function openLinkModal(url) {
    const modal = $('#linkModal');
    if (!modal) return;
    pendingUrl = url;
    let host = url;
    try { host = new URL(url, location.href).hostname; } catch (_) { /* yok */ }
    const hostEl = $('#linkHost');
    const urlEl = $('#linkUrl');
    if (hostEl) hostEl.textContent = host;
    if (urlEl) urlEl.textContent = url;
    modal.classList.remove('hidden');
  }

  function closeLinkModal() {
    const modal = $('#linkModal');
    if (modal) modal.classList.add('hidden');
    pendingUrl = '';
  }

  SX.openExternal = function (url) {
    if (!url) return false;
    if (CFG.confirmLinks === false) {
      window.open(url, '_blank', 'noopener,noreferrer');
      return true;
    }
    openLinkModal(url);
    return true;
  };

  function initExternalLinks() {
    // Dış bağlantıları yakala (dinamik eklenenler dahil)
    document.addEventListener('click', (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const t = e.target;
      if (!(t instanceof Element)) return;
      const a = t.closest('a[data-external]');
      if (!a) return;
      const href = a.getAttribute('href');
      if (!href) return;
      if (CFG.confirmLinks === false) return;
      e.preventDefault();
      openLinkModal(a.href);
    });

    const cancel = $('#linkCancel');
    const proceed = $('#linkProceed');
    const modal = $('#linkModal');

    if (cancel) cancel.addEventListener('click', closeLinkModal);
    if (proceed) {
      proceed.addEventListener('click', () => {
        const url = pendingUrl;
        closeLinkModal();
        if (url) window.open(url, '_blank', 'noopener,noreferrer');
      });
    }
    if (modal) {
      modal.addEventListener('click', (e) => { if (e.target === modal) closeLinkModal(); });
    }
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal && !modal.classList.contains('hidden')) closeLinkModal();
      if (e.key === 'Enter' && modal && !modal.classList.contains('hidden')) {
        e.preventDefault();
        if (proceed) proceed.click();
      }
    });
  }

  /* ── Sağ tık menüsü ────────────────────────────────────── */
  function initContextMenu() {
    const menu = $('#ctxMenu');
    if (!menu) return;

    function close() {
      menu.classList.add('hidden');
      menu.setAttribute('aria-hidden', 'true');
    }

    function open(x, y) {
      const playing = SX.audio && SX.audio.isPlaying();
      const label = $('#ctxToggleMusicLabel');
      if (label) label.textContent = playing ? 'Müziği duraklat' : 'Müziği başlat';

      menu.classList.remove('hidden');
      menu.setAttribute('aria-hidden', 'false');
      const r = menu.getBoundingClientRect();
      const px = Math.max(10, Math.min(x, window.innerWidth - r.width - 10));
      const py = Math.max(10, Math.min(y, window.innerHeight - r.height - 10));
      menu.style.left = `${px}px`;
      menu.style.top = `${py}px`;
    }

    window.addEventListener('contextmenu', (e) => {
      const t = e.target;
      if (t instanceof Element && t.closest('input, textarea, .link-url, .terminal-body')) return;
      e.preventDefault();
      open(e.clientX, e.clientY);
    });

    menu.addEventListener('click', async (e) => {
      const t = e.target;
      const item = t instanceof Element ? t.closest('.ctx-item') : null;
      if (!item) return;
      const action = item.dataset.ctx;

      if (action === 'copy-discord') {
        const ok = await SX.copy(username);
        SX.toast(ok ? `Discord kullanıcı adı kopyalandı: ${username}` : `Discord: ${username}`);
      } else if (action === 'toggle-music') {
        if (SX.audio) SX.audio.toggle();
      } else if (action === 'next-track') {
        if (SX.audio) SX.audio.next();
      } else if (action === 'open-projects') {
        if (SX.projects) SX.projects.open();
      } else if (action === 'open-skills') {
        if (SX.skills) SX.skills.open();
      } else if (action === 'toggle-terminal') {
        if (SX.terminal) SX.terminal.toggle();
      } else if (action === 'cycle-bg') {
        SX.cycleBg();
      } else if (action === 'cycle-theme') {
        SX.nextTheme();
      }
      close();
    });

    window.addEventListener('pointerdown', (e) => {
      if (menu.classList.contains('hidden')) return;
      const t = e.target;
      if (t instanceof Element && t.closest('#ctxMenu')) return;
      close();
    }, true);
    window.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
    window.addEventListener('blur', close);
    window.addEventListener('resize', close);
    window.addEventListener('scroll', close, { passive: true });
  }

  /* ── Kurulum ───────────────────────────────────────────── */
  function boot() {
    buildSocialDock();
    initExternalLinks();
    initContextMenu();

    const techClose = $('#techClose');
    const techModal = $('#techModal');
    if (techClose) techClose.addEventListener('click', closeTechModal);
    if (techModal) techModal.addEventListener('click', (e) => { if (e.target === techModal) closeTechModal(); });
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeTechModal();
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
