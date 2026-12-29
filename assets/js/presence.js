/*
 * SORXTY — Discord varlığı: Lanyard (REST + WebSocket), Spotify ilerlemesi,
 * profil kartı modalı. discordId boşsa zarif bir çevrimdışı kart gösterilir.
 */
(function () {
  'use strict';

  const SX = window.SX;
  if (!SX) return;
  const { CFG, $, clamp, escapeHtml } = SX;

  const username = CFG.discordUsername || 'sorxty';

  const el = {
    mainStatus: $('#mainStatusDot'), miniStatus: $('#miniStatusDot'), entryStatus: $('#entryStatusDot'), dcStatus: $('#dcStatusDot'),
    pcAvatarDot: $('#pcAvatarDot'), dcAvatarDot: $('#dcAvatarDot'),
    pcStatusText: $('#pcStatusText'),
    pillUsername: $('#pillUsername'), pillBadge: $('#pillBadge'), handle: $('#subcardHandle'),
    activityArt: $('#activityArt'), activityText: $('#activityText'), activityDot: $('#activityDot'),
    spotifyWrap: $('#spotifyProgress'), spotifyFill: $('#spotifyFill'), spotifyCur: $('#spotifyCur'), spotifyDur: $('#spotifyDur'),
    bgBanner: $('#bgBanner'), cardBannerGlow: $('#cardBannerGlow'), ambient: $('#dynamicAmbient'),
    dcModal: $('#discordModal'), dcBanner: $('#dcBanner'), dcClose: $('#dcClose'),
    dcDisplayName: $('#dcDisplayName'), dcUsername: $('#dcUsername'), dcBadges: $('#dcBadges'), dcAbout: $('#dcAbout'),
    dcActIcon: $('#dcActIcon'), dcActName: $('#dcActName'), dcActDetail: $('#dcActDetail'), dcLinks: $('#dcLinks'),
    subcard: $('#discordSubcard')
  };

  const state = {
    status: 'online',
    user: { username, global_name: CFG.name || 'Sorxty' },
    activity: null
  };

  /* ── Sosyal bağlantı tanımları (arayüz de bunu kullanır) ── */
  const SOCIAL_DEFS = [
    { key: 'discord', label: 'Discord', icon: 'ic-discord', color: '88, 101, 242' },
    { key: 'gunslol', label: 'guns.lol', icon: 'ic-gunslol', color: '177, 102, 230' },
    { key: 'youtube', label: 'YouTube', icon: 'ic-youtube', color: '255, 64, 64' },
    { key: 'instagram', label: 'Instagram', icon: 'ic-instagram', color: '225, 48, 108' },
    { key: 'github', label: 'GitHub', icon: 'ic-github', color: '240, 246, 252' }
  ];

  function resolveLink(key) {
    const links = CFG.links || {};
    if (key === 'discord') {
      if (links.discord) return links.discord;
      if (CFG.discordId) return `https://discord.com/users/${CFG.discordId}`;
      return '';
    }
    return links[key] || '';
  }

  SX.social = {
    defs: SOCIAL_DEFS,
    resolve: resolveLink,
    icon(id, cls) {
      return `<svg${cls ? ` class="${cls}"` : ''} viewBox="0 0 24 24" aria-hidden="true"><use href="#${id}"></use></svg>`;
    }
  };

  /* ── Yardımcılar ── */
  const STATUS_LABELS = {
    online: 'çevrimiçi',
    idle: 'boşta',
    dnd: 'rahatsız etme',
    offline: 'çevrimdışı'
  };

  function setDots(status) {
    [el.mainStatus, el.miniStatus, el.entryStatus, el.dcStatus, el.pcAvatarDot, el.dcAvatarDot].forEach((d) => {
      if (!d) return;
      d.classList.remove('online', 'idle', 'dnd', 'offline');
      d.classList.add(status);
    });
    if (el.pcStatusText) el.pcStatusText.textContent = STATUS_LABELS[status] || STATUS_LABELS.offline;
  }

  function setBadge(text, cls) {
    if (!el.pillBadge) return;
    if (!text) {
      el.pillBadge.className = 'pill-badge hidden';
      el.pillBadge.textContent = '';
      return;
    }
    el.pillBadge.textContent = text;
    el.pillBadge.className = `pill-badge ${cls || ''}`.trim();
  }

  function hideActivityArt() {
    if (!el.activityArt) return;
    el.activityArt.classList.add('hidden');
    el.activityArt.removeAttribute('src');
  }

  function setActivityArt(url, title) {
    if (!el.activityArt) return;
    if (!url) { hideActivityArt(); return; }
    el.activityArt.onerror = () => hideActivityArt();
    el.activityArt.src = url;
    el.activityArt.alt = title || 'Aktivite görseli';
    el.activityArt.classList.remove('hidden');
  }

  let spotifyTimer = null;
  function clearSpotifyTimer() {
    if (spotifyTimer) { clearInterval(spotifyTimer); spotifyTimer = null; }
  }

  function extractColor(url, cb) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const c = document.createElement('canvas');
        c.width = 10; c.height = 10;
        const cx = c.getContext('2d');
        cx.drawImage(img, 0, 0, 10, 10);
        const d = cx.getImageData(0, 0, 10, 10).data;
        let r = 0, g = 0, b = 0, n = 0;
        for (let i = 0; i < d.length; i += 4) {
          const br = (d[i] + d[i + 1] + d[i + 2]) / 3;
          if (br > 30 && br < 230) { r += d[i]; g += d[i + 1]; b += d[i + 2]; n += 1; }
        }
        cb(n ? { r: Math.round(r / n), g: Math.round(g / n), b: Math.round(b / n) } : { r: 139, g: 156, b: 255 });
      } catch (_) {
        cb({ r: 139, g: 156, b: 255 });
      }
    };
    img.onerror = () => cb({ r: 30, g: 215, b: 96 });
    img.src = url;
  }

  function resetAmbientToDefault() {
    if (!el.ambient) return;
    el.ambient.style.background = '';
    el.ambient.style.opacity = '';
  }

  /* ── Discord modalı ── */
  function renderModal() {
    if (!el.dcDisplayName) return;
    const u = state.user;
    el.dcDisplayName.textContent = u.global_name || u.username;
    el.dcUsername.textContent = `@${u.username}`;
    el.dcBadges.innerHTML = ['Discord', 'Geliştirici']
      .map((b) => `<span class="dc-badge-chip">${escapeHtml(b)}</span>`).join('');
    el.dcAbout.textContent = (CFG.bio || []).join(' · ') || '—';

    const act = state.activity;
    if (act) {
      el.dcActName.textContent = act.name;
      el.dcActDetail.textContent = act.detail || '';
      el.dcActIcon.innerHTML = act.art
        ? `<img src="${escapeHtml(act.art)}" alt="">`
        : `<svg viewBox="0 0 24 24"><use href="#ic-spark"></use></svg>`;
    } else {
      el.dcActName.textContent = state.status === 'offline' ? 'Offline' : 'Active on Discord';
      el.dcActDetail.textContent = state.status === 'offline' ? 'Şu an çevrimdışı' : `@${u.username}`;
      el.dcActIcon.innerHTML = `<svg viewBox="0 0 24 24"><use href="#ic-spark"></use></svg>`;
    }
  }

  function buildModalLinks() {
    if (!el.dcLinks) return;
    el.dcLinks.innerHTML = '';
    SOCIAL_DEFS.forEach((def) => {
      const url = resolveLink(def.key);
      let node;
      if (url) {
        node = document.createElement('a');
        node.className = 'dc-link-btn';
        node.href = url;
        node.target = '_blank';
        node.rel = 'noopener noreferrer';
        node.dataset.external = '';
        node.innerHTML = `${SX.social.icon(def.icon)}<span>${escapeHtml(def.label)}</span>`;
      } else {
        node = document.createElement('button');
        node.type = 'button';
        node.className = 'dc-link-btn' + (def.key === 'discord' ? '' : ' is-unlinked');
        node.title = def.key === 'discord'
          ? 'Kullanıcı adını kopyala'
          : `${def.label} bağlantısı henüz eklenmedi`;
        node.innerHTML = `${SX.social.icon(def.icon)}<span>${escapeHtml(def.label)}</span>`;
        node.addEventListener('click', async () => {
          if (def.key === 'discord') {
            const ok = await SX.copy(username);
            SX.toast(ok ? `Discord kullanıcı adı kopyalandı: ${username}` : `Discord: ${username}`);
          } else {
            SX.toast(`${def.label} bağlantısı henüz eklenmedi`);
          }
        });
      }
      el.dcLinks.appendChild(node);
    });
  }

  function openModal() {
    renderModal();
    if (el.dcModal) el.dcModal.classList.remove('hidden');
  }

  function closeModal() {
    if (el.dcModal) el.dcModal.classList.add('hidden');
  }

  /* ── Lanyard verisini uygula ── */
  function applyPresence(data) {
    if (!data) return;
    const user = data.discord_user || {};
    const status = ['online', 'idle', 'dnd', 'offline'].includes(data.discord_status) ? data.discord_status : 'offline';
    state.status = status;
    state.user = {
      username: user.username || username,
      global_name: user.global_name || CFG.name || user.username || username
    };

    setDots(status);
    if (el.pillUsername) el.pillUsername.textContent = state.user.username;
    if (el.handle) el.handle.textContent = `@${state.user.username}`;

    // Banner / arka plan
    if (user.id && user.banner) {
      const ext = user.banner.startsWith('a_') ? 'gif' : 'png';
      const url = `https://cdn.discordapp.com/banners/${user.id}/${user.banner}.${ext}?size=1024`;
      if (el.bgBanner) { el.bgBanner.style.backgroundImage = `url("${url}")`; el.bgBanner.style.opacity = '0.32'; }
      if (el.cardBannerGlow) { el.cardBannerGlow.style.backgroundImage = `url("${url}")`; el.cardBannerGlow.classList.add('has-banner'); }
      if (el.dcBanner) el.dcBanner.style.backgroundImage = `url("${url}")`;
    }

    clearSpotifyTimer();
    if (el.spotifyWrap) el.spotifyWrap.classList.add('hidden');

    /* Spotify */
    if (data.listening_to_spotify && data.spotify) {
      const sp = data.spotify;
      setBadge('Spotify', 'badge-spotify');
      if (el.activityDot) el.activityDot.classList.add('live');
      if (el.activityText) {
        el.activityText.textContent = `Listening to ${sp.song} — ${sp.artist}`;
        el.activityText.title = `Listening to ${sp.song} — ${sp.artist}`;
      }
      setActivityArt(sp.album_art_url, sp.album);
      state.activity = { name: sp.song || 'Spotify', detail: sp.artist || '', art: sp.album_art_url || '' };

      if (sp.timestamps && el.spotifyWrap && el.spotifyFill) {
        const start = sp.timestamps.start;
        const end = sp.timestamps.end;
        const total = Math.max(1, end - start);
        el.spotifyWrap.classList.remove('hidden');
        const updateBar = () => {
          const cur = clamp(Date.now() - start, 0, total);
          el.spotifyFill.style.setProperty('--sp-pct', `${((cur / total) * 100).toFixed(2)}%`);
          if (el.spotifyCur) el.spotifyCur.textContent = SX.formatTime(cur / 1000);
          if (el.spotifyDur) el.spotifyDur.textContent = SX.formatTime(total / 1000);
        };
        updateBar();
        spotifyTimer = setInterval(updateBar, 1000);
      }

      if (sp.album_art_url) {
        extractColor(sp.album_art_url, (c) => {
          if (!el.ambient) return;
          el.ambient.style.background = `radial-gradient(circle at 50% 50%, rgba(${c.r},${c.g},${c.b},0.42) 0%, transparent 64%)`;
          el.ambient.style.opacity = '0.75';
        });
      }
    } else {
      /* Spotify dışı aktiviteler */
      const acts = (data.activities || []).filter((a) => a.id !== 'spotify:1');
      const main = acts.find((a) => a.type !== 4) || acts[0];
      resetAmbientToDefault();

      if (main) {
        const name = main.name || 'Aktivite';
        const details = main.details ? ` — ${main.details}` : '';
        const prefixes = { 0: 'Playing ', 1: 'Streaming ', 2: 'Listening to ', 3: 'Watching ', 5: 'Competing in ' };
        let text;
        if (main.type === 4) {
          text = main.state || main.name || 'Aktif';
        } else {
          text = `${prefixes[main.type] || ''}${name}${details}`;
          if (main.state) text += ` · ${main.state}`;
        }

        setBadge(name.length > 16 ? `${name.slice(0, 15)}…` : name, 'badge-active');
        if (el.activityDot) el.activityDot.classList.add('live');
        if (el.activityText) {
          el.activityText.textContent = text;
          el.activityText.title = main.assets && main.assets.large_text ? `${text} · ${main.assets.large_text}` : text;
        }

        let artUrl = '';
        if (main.application_id && main.assets && main.assets.large_image) {
          const imgKey = main.assets.large_image;
          artUrl = imgKey.startsWith('mp:')
            ? `https://media.discordapp.net/${imgKey.slice(3)}`
            : `https://cdn.discordapp.com/app-assets/${main.application_id}/${imgKey}.png`;
        }
        setActivityArt(artUrl, name);
        state.activity = {
          name,
          detail: [main.details, main.state].filter(Boolean).join(' · '),
          art: artUrl
        };
      } else if (status !== 'offline') {
        setBadge('', '');
        if (el.activityDot) el.activityDot.classList.add('live');
        if (el.activityText) { el.activityText.textContent = "Discord'da aktif"; el.activityText.title = ''; }
        hideActivityArt();
        state.activity = { name: 'Active on Discord', detail: `@${state.user.username}`, art: '' };
      } else {
        setBadge('', '');
        if (el.activityDot) el.activityDot.classList.remove('live');
        if (el.activityText) { el.activityText.textContent = 'Şu an çevrimdışı'; el.activityText.title = ''; }
        hideActivityArt();
        state.activity = null;
      }
    }

    renderModal();
  }

  /* ── discordId yoksa sabit kart: site çevrimiçi görünür ── */
  function applyStatic() {
    state.status = 'online';
    state.user = { username, global_name: CFG.name || username };
    state.activity = null;
    setDots('online');
    if (el.pillUsername) el.pillUsername.textContent = username;
    if (el.handle) el.handle.textContent = `@${username}`;
    setBadge('', '');
    if (el.activityDot) el.activityDot.classList.add('live');
    if (el.activityText) { el.activityText.textContent = 'Şu an çevrimiçi'; el.activityText.title = ''; }
    hideActivityArt();
    if (el.spotifyWrap) el.spotifyWrap.classList.add('hidden');
    renderModal();
  }

  /* ── Lanyard canlı bağlantısı ── */
  function connectLanyard(id) {
    fetch(`https://api.lanyard.rest/v1/users/${encodeURIComponent(id)}`)
      .then((r) => r.json())
      .then((json) => { if (json && json.success && json.data) applyPresence(json.data); })
      .catch(() => { /* WebSocket yine de denenebilir */ });

    let socket = null;
    let heartbeat = null;
    let retryTimer = null;

    function connect() {
      clearInterval(heartbeat);
      clearTimeout(retryTimer);
      try {
        socket = new WebSocket('wss://api.lanyard.rest/socket');
      } catch (_) {
        retryTimer = setTimeout(connect, 8000);
        return;
      }

      socket.onmessage = (e) => {
        try {
          const msg = JSON.parse(e.data);
          if (msg.op === 1) {
            const interval = (msg.d && msg.d.heartbeat_interval) || 30000;
            clearInterval(heartbeat);
            heartbeat = setInterval(() => {
              if (socket && socket.readyState === WebSocket.OPEN) socket.send(JSON.stringify({ op: 3 }));
            }, interval);
            socket.send(JSON.stringify({ op: 2, d: { subscribe_to_id: id } }));
          } else if (msg.t === 'INIT_STATE' || msg.t === 'PRESENCE_UPDATE') {
            // INIT_STATE, kullanıcı ID'sine göre anahtarlanmış bir sözlük olabilir
            const d = msg.d || {};
            const payload = d[id] || (d.discord_user ? d : d[Object.keys(d)[0]]);
            if (payload && payload.discord_user) applyPresence(payload);
          }
        } catch (err) {
          console.warn('[SORXTY] Lanyard mesajı çözümlenemedi:', err);
        }
      };

      socket.onclose = () => {
        clearInterval(heartbeat);
        retryTimer = setTimeout(connect, 5000);
      };

      socket.onerror = () => {
        try { socket.close(); } catch (_) { /* yok */ }
      };
    }

    connect();
  }

  /* ── Kurulum ── */
  function boot() {
    // Profil fotoğrafı: config.js → avatar (tüm avatar görsellerine uygulanır)
    if (CFG.avatar) {
      document.querySelectorAll('img[data-avatar]').forEach((img) => {
        if (img.getAttribute('src') !== CFG.avatar) img.src = CFG.avatar;
      });
    }
    buildModalLinks();

    if (el.subcard) el.subcard.addEventListener('click', openModal);
    if (el.dcClose) el.dcClose.addEventListener('click', closeModal);
    if (el.dcModal) {
      el.dcModal.addEventListener('click', (e) => { if (e.target === el.dcModal) closeModal(); });
    }
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && el.dcModal && !el.dcModal.classList.contains('hidden')) closeModal();
    });

    if (CFG.discordId) connectLanyard(CFG.discordId);
    else applyStatic();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
