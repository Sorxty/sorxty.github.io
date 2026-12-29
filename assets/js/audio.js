/*
 * SORXTY — Müzik çalar: YouTube çalma listesi (gizli IFrame API),
 * isteğe bağlı yerel ses dosyası, kapak, ilerleme, ses ve şarkı listesi.
 */
(function () {
  'use strict';

  const SX = window.SX;
  if (!SX) return;
  const { CFG, $, clamp, formatTime, escapeHtml } = SX;

  function bootAudio() {
    const dock = $('#musicDock');
    const tracks = (CFG.tracks || []).filter((t) => t && (t.id || t.src));

    if (!dock) return;
    if (!tracks.length) {
      dock.style.display = 'none';
      SX.audio = { toggle() {}, play() {}, pause() {}, next() {}, prev() {}, isPlaying: () => false, currentIndex: () => 0, tracks: [] };
      return;
    }

    const cover = $('#mpCover');
    const titleEl = $('#mpTrackName');
    const artistEl = $('#mpArtistName');
    const curEl = $('#mpCur');
    const durEl = $('#mpDur');
    const prog = $('#mpProgressTrack');
    const fill = $('#mpProgressFill');
    const prevBtn = $('#mpPrevBtn');
    const nextBtn = $('#mpNextBtn');
    const toggleBtn = $('#mpToggleBtn');
    const playIcon = $('#mpPlayIcon');
    const pauseIcon = $('#mpPauseIcon');
    const volSlider = $('#mpVolSlider');
    const volBtn = $('#mpVolBtn');
    const volIcon = $('#mpVolIcon');
    const npToast = $('#nowPlayingToast');
    const npText = $('#npToastText');
    const coverBtn = $('#mpCoverBtn');
    const trackBtn = $('#mpTrackBtn');
    const dropdown = $('#musicDropdown');
    const audio = $('#bgAudio') || new Audio();
    const ytHolder = $('#ytAudioPlayer');

    if (audio.tagName === 'AUDIO') {
      audio.preload = 'metadata';
      audio.loop = false;
    }

    let idx = 0;
    let usingLocal = false;
    let seeking = false;
    let npTimer = null;
    let tickTimer = null;
    let watchdog = null;
    let ytFailCount = 0;

    /* ── YouTube durumu ── */
    let ytPlayer = null;
    let ytReady = false;
    let ytApiRequested = false;
    let pendingPlay = false;
    let wantPlay = false;
    let lastYtId = null;

    /* ── Ses seviyesi ── */
    let vol = Number(CFG.musicVolume);
    if (!isFinite(vol)) vol = 0.35;
    vol = clamp(vol, 0, 1);
    try {
      const saved = localStorage.getItem('sorxty_vol');
      if (saved !== null && !isNaN(Number(saved))) vol = clamp(Number(saved), 0, 1);
    } catch (_) { /* yok */ }

    function current() { return tracks[idx]; }

    /* Sesi kapatınca önceki seviye hatırlanır; hoparlör simgesine tıklayınca geri gelir */
    let lastVol = vol > 0.02 ? vol : 0.35;

    function saveVolume() {
      try { localStorage.setItem('sorxty_vol', vol.toFixed(2)); } catch (_) { /* yok */ }
    }

    function updateVolUI() {
      const pct = Math.round(vol * 100);
      const muted = vol <= 0.005;
      if (volSlider) {
        volSlider.value = String(pct);
        volSlider.style.setProperty('--vol', `${pct}%`);
        volSlider.setAttribute('aria-valuetext', muted ? 'Sessiz' : `Ses ${pct}%`);
      }
      if (volBtn) {
        volBtn.classList.toggle('is-muted', muted);
        volBtn.setAttribute('aria-pressed', muted ? 'true' : 'false');
        volBtn.title = muted ? 'Sesi aç' : 'Sesi kapat';
      }
      if (volIcon) {
        const use = volIcon.querySelector('use');
        if (use) use.setAttribute('href', muted ? '#ic-volume-x' : '#ic-volume');
      }
    }

    function applyVolume(v) {
      vol = clamp(v, 0, 1);
      if (vol > 0.005) lastVol = vol;
      audio.volume = vol;
      if (ytReady && ytPlayer) {
        try { ytPlayer.setVolume(Math.round(vol * 100)); } catch (_) { /* yok */ }
      }
      updateVolUI();
    }

    function toggleMute() {
      if (vol > 0.005) {
        lastVol = vol;
        applyVolume(0);
      } else {
        applyVolume(lastVol || Number(CFG.musicVolume) || 0.35);
      }
      saveVolume();
    }

    /* ── Arayüz ── */
    function updateTrackUI(t) {
      if (titleEl) titleEl.textContent = t.title || 'Adsız parça';
      if (artistEl) artistEl.textContent = t.artist || CFG.name || '';
      if (cover) {
        const src = t.cover || (t.id
          ? `https://i.ytimg.com/vi/${t.id}/hqdefault.jpg`
          : 'assets/img/favicon.svg');
        cover.onerror = () => {
          cover.onerror = null;
          cover.src = 'assets/img/favicon.svg';
        };
        cover.src = src;
        cover.alt = `${t.title || 'Parça'} kapağı`;
      }
      SX.state.bpm = clamp(Number(t.bpm) || 142, 60, 200);
      SX.state.beatOffset = Number(t.beatOffset) || 0;
      SX.state.musicTime = 0;
      SX.state.musicTimeAt = 0;
    }

    function setPlayingUI(on) {
      SX.state.playing = on;
      dock.classList.toggle('playing', on);
      if (playIcon) playIcon.classList.toggle('hidden', on);
      if (pauseIcon) pauseIcon.classList.toggle('hidden', !on);
      if (toggleBtn) {
        toggleBtn.title = on ? 'Duraklat' : 'Oynat';
        toggleBtn.setAttribute('aria-label', on ? 'Duraklat' : 'Oynat');
      }
    }

    function setProgress(cur, dur) {
      const pct = dur > 0 ? clamp((cur / dur) * 100, 0, 100) : 0;
      if (fill) fill.style.width = `${pct.toFixed(2)}%`;
      if (prog) prog.setAttribute('aria-valuenow', String(Math.round(pct)));
      if (curEl) curEl.textContent = formatTime(cur);
      if (durEl) durEl.textContent = formatTime(dur);
    }

    function showNowPlaying() {
      if (!npToast || !npText) return;
      const t = current();
      npText.textContent = `Şimdi çalıyor: ${t.title} — ${t.artist || CFG.name || ''}`;
      npToast.classList.add('show');
      clearTimeout(npTimer);
      npTimer = setTimeout(() => npToast.classList.remove('show'), 3000);
    }

    /* ── Ritim motoru ──
       YouTube sesi tarayıcıda analiz edilemediği için nabız, parçanın BPM'i ve
       gerçek oynatma zamanından üretilir; alttaki ekolayzer ve arka plan bu
       ritimle (vuruş → yüksel, arası → yavaşça sön) senkronize hareket eder. ── */
    function synth(cur) {
      const t = current() || {};
      const bpm = clamp(Number(t.bpm) || 142, 60, 200);
      const beatLen = 60 / bpm;
      const off = Number(t.beatOffset) || 0;
      const wrap = (v) => ((v % 1) + 1) % 1;
      const kick = Math.pow(1 - wrap((cur - off) / beatLen), 2.4);
      const half = Math.pow(1 - wrap((cur - off) / (beatLen * 2)), 2.8);
      const eighth = Math.pow(1 - wrap((cur - off) / (beatLen / 2)), 5) * 0.28;

      SX.state.bpm = bpm;
      SX.state.energy = 0.42 + kick * 0.3;
      SX.state.bass = clamp(0.16 + kick * 0.62 + half * 0.16 + eighth * 0.12, 0, 1);

      const spec = SX.state.spectrum instanceof Uint8Array && SX.state.spectrum.length === 40
        ? SX.state.spectrum
        : new Uint8Array(40);
      for (let i = 0; i < spec.length; i++) {
        const band = i / (spec.length - 1); // 0: bas, 1: tiz
        const low = (1 - band) * kick * 1.05;
        const mid = Math.max(0, 1 - Math.abs(band - 0.35) * 2.2) * half * 0.55;
        const high = band * (eighth + kick * 0.3);
        const texture = 0.86 + 0.14 * Math.sin(cur * (2.2 + band * 7.5) + i * 0.9);
        const val = (0.08 + low + mid + high) * texture;
        spec[i] = clamp(Math.round(val * 255), 0, 255);
      }
      SX.state.spectrum = spec;
    }

    function tick() {
      let cur = 0;
      let dur = 0;
      const now = performance.now();
      if (usingLocal) {
        cur = audio.currentTime || 0;
        dur = isFinite(audio.duration) ? audio.duration : 0;
      } else if (ytReady && ytPlayer) {
        try {
          cur = ytPlayer.getCurrentTime() || 0;
          dur = ytPlayer.getDuration() || 0;
        } catch (_) { /* yok */ }
      }
      if (SX.state.playing) {
        SX.state.musicTime = cur;
        SX.state.musicTimeAt = now;
        synth(cur);
      }
      if (!seeking) setProgress(cur, dur);
    }

    function startTicker() {
      if (tickTimer) return;
      tickTimer = setInterval(tick, 120);
      tick();
    }

    function stopTicker() {
      if (tickTimer) {
        clearInterval(tickTimer);
        tickTimer = null;
      }
      if (!SX.state.playing) {
        SX.state.spectrum = null;
        SX.state.bass = 0;
        SX.state.energy = 0;
        SX.state.musicTimeAt = 0;
      }
    }

    /* ── Şarkı listesi ── */
    function updateDropdownActive() {
      if (!dropdown) return;
      Array.from(dropdown.querySelectorAll('.music-drop-item')).forEach((btn, i) => {
        btn.classList.toggle('active', i === idx);
        btn.setAttribute('aria-current', i === idx ? 'true' : 'false');
      });
    }

    function buildDropdown() {
      if (!dropdown) return;
      dropdown.innerHTML = '';
      tracks.forEach((t, i) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `music-drop-item${i === idx ? ' active' : ''}`;
        btn.setAttribute('role', 'menuitem');
        btn.setAttribute('aria-current', i === idx ? 'true' : 'false');
        btn.innerHTML =
          `<span class="music-drop-name">${escapeHtml(t.title || 'Adsız parça')}</span>` +
          `<span class="music-drop-artist">${escapeHtml(t.artist || '')}</span>`;
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          selectTrack(i, true);
          closeDropdown();
        });
        dropdown.appendChild(btn);
      });
    }

    function setDropdownOpen(open) {
      if (!dropdown) return;
      dropdown.classList.toggle('hidden', !open);
      [coverBtn, trackBtn].forEach((btn) => {
        if (btn) btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
      if (open) updateDropdownActive();
    }

    function closeDropdown() { setDropdownOpen(false); }

    function toggleDropdown(e) {
      if (e) e.stopPropagation();
      if (!dropdown) return;
      setDropdownOpen(dropdown.classList.contains('hidden'));
    }

    /* ── Oynatma ── */
    function armWatchdog() {
      clearTimeout(watchdog);
      watchdog = setTimeout(() => {
        if (usingLocal || !ytPlayer || !ytReady) return;
        let s = -1;
        try { s = ytPlayer.getPlayerState(); } catch (_) { /* yok */ }
        if (s === 1 || s === 3) return;
        setPlayingUI(false);
        stopTicker();
        if (wantPlay) {
          wantPlay = false;
          SX.toast('Müzik otomatik başlamadı — oynat düğmesine bas.');
        }
      }, 4500);
    }

    function pauseSources() {
      wantPlay = false;
      clearTimeout(watchdog);
      if (!audio.paused) audio.pause();
      if (ytReady && ytPlayer) {
        try { ytPlayer.pauseVideo(); } catch (_) { /* yok */ }
      }
    }

    function armPending() {
      pendingPlay = true;
      wantPlay = true;
      setPlayingUI(true);
      ensureYTAPI();
    }

    function playYouTube(t) {
      if (!t || !t.id) {
        setPlayingUI(false);
        SX.toast('Bu parça için oynatılabilir bir kaynak yok.');
        return;
      }
      usingLocal = false;
      if (!audio.paused) audio.pause();
      wantPlay = true;

      if (ytReady && ytPlayer) {
        try {
          if (lastYtId !== t.id) {
            lastYtId = t.id;
            ytPlayer.loadVideoById(t.id);
          } else {
            ytPlayer.playVideo();
          }
        } catch (_) {
          try {
            lastYtId = t.id;
            ytPlayer.loadVideoById(t.id);
          } catch (__) { /* yok */ }
        }
        setPlayingUI(true);
        startTicker();
        armWatchdog();
      } else {
        armPending();
      }
    }

    function playLocal(t) {
      if (!t.src) return;
      usingLocal = true;
      if (ytReady && ytPlayer) {
        try { ytPlayer.pauseVideo(); } catch (_) { /* yok */ }
      }
      wantPlay = false;
      clearTimeout(watchdog);
      try {
        audio.dataset.track = t.src;
        audio.src = t.src;
        audio.volume = vol;
        const p = audio.play();
        if (p && typeof p.then === 'function') {
          p.catch(() => {
            if (!usingLocal) return;
            usingLocal = false;
            if (t.id) playYouTube(t);
            else {
              setPlayingUI(false);
              stopTicker();
              SX.toast('Ses dosyası yüklenemedi.');
            }
          });
        }
      } catch (_) {
        usingLocal = false;
        if (t.id) playYouTube(t);
        else {
          setPlayingUI(false);
          SX.toast('Ses dosyası yüklenemedi.');
        }
      }
    }

    function selectTrack(i, autoplay) {
      idx = ((i % tracks.length) + tracks.length) % tracks.length;
      const t = current();
      pauseSources();
      usingLocal = false;
      setProgress(0, 0);
      stopTicker();
      updateTrackUI(t);
      updateDropdownActive();

      if (!autoplay) {
        setPlayingUI(false);
        return;
      }

      if (t.src) playLocal(t);
      else playYouTube(t);
      showNowPlaying();
    }

    function play(announce) {
      const t = current();
      if (!t) return;

      if (usingLocal && t.src && audio.dataset.track === t.src) {
        audio.volume = vol;
        const p = audio.play();
        if (p && typeof p.catch === 'function') {
          p.catch(() => {
            usingLocal = false;
            if (t.id) playYouTube(t);
            else setPlayingUI(false);
          });
        }
        if (announce) showNowPlaying();
        return;
      }

      if (t.src) playLocal(t);
      else playYouTube(t);
      if (announce) showNowPlaying();
    }

    function pause() {
      wantPlay = false;
      pendingPlay = false;
      clearTimeout(watchdog);
      if (!audio.paused) audio.pause();
      if (ytReady && ytPlayer) {
        try { ytPlayer.pauseVideo(); } catch (_) { /* yok */ }
      }
      setPlayingUI(false);
      stopTicker();
    }

    function toggle() {
      if (SX.state.playing) pause();
      else play(true);
    }

    function next() { selectTrack(idx + 1, true); }
    function prev() { selectTrack(idx - 1, true); }

    /* ── YouTube IFrame API ── */
    function ensureYTAPI() {
      if (window.YT && window.YT.Player) {
        createYTPlayer();
        return;
      }
      if (ytApiRequested) return;
      ytApiRequested = true;

      const prevCb = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = function () {
        try { if (typeof prevCb === 'function') prevCb(); } catch (_) { /* yok */ }
        createYTPlayer();
      };

      if (!document.querySelector('script[data-yt-api]')) {
        const s = document.createElement('script');
        s.src = 'https://www.youtube.com/iframe_api';
        s.async = true;
        s.dataset.ytApi = '1';
        s.onerror = () => {
          ytApiRequested = false;
          pendingPlay = false;
          wantPlay = false;
          setPlayingUI(false);
          stopTicker();
          SX.toast('YouTube oynatıcısı yüklenemedi.');
        };
        document.head.appendChild(s);
      }
    }

    function createYTPlayer() {
      if (ytPlayer || !ytHolder || !window.YT || !window.YT.Player) return;
      const t = current();
      const opts = {
        width: 200,
        height: 200,
        playerVars: {
          autoplay: 0,
          controls: 0,
          disablekb: 1,
          fs: 0,
          modestbranding: 1,
          playsinline: 1,
          rel: 0
        },
        events: {
          onReady: onYTReady,
          onStateChange: onYTState,
          onError: onYTError
        }
      };
      if (t && t.id) {
        opts.videoId = t.id;
        lastYtId = t.id;
      }
      if (/^https?:/.test(location.protocol)) opts.playerVars.origin = location.origin;
      try {
        ytPlayer = new window.YT.Player(ytHolder, opts);
      } catch (err) {
        console.warn('[SORXTY] YouTube oynatıcısı oluşturulamadı:', err);
        ytPlayer = null;
        pendingPlay = false;
        wantPlay = false;
        setPlayingUI(false);
        stopTicker();
        SX.toast('YouTube oynatıcısı başlatılamadı.');
      }
    }

    function onYTReady() {
      ytReady = true;
      applyVolume(vol);
      if (!pendingPlay) return;
      pendingPlay = false;
      const t = current();
      if (!t || !t.id) return;
      wantPlay = true;
      try {
        if (lastYtId !== t.id) {
          lastYtId = t.id;
          ytPlayer.loadVideoById(t.id);
        } else {
          ytPlayer.playVideo();
        }
      } catch (_) { /* yok */ }
      setPlayingUI(true);
      startTicker();
      armWatchdog();
    }

    function onYTState(e) {
      const YT = window.YT;
      if (!YT || !YT.PlayerState) return;
      const S = YT.PlayerState;

      if (e.data === S.PLAYING) {
        ytFailCount = 0;
        clearTimeout(watchdog);
        setPlayingUI(true);
        startTicker();
      } else if (e.data === S.PAUSED) {
        if (!usingLocal) {
          setPlayingUI(false);
          stopTicker();
        }
      } else if (e.data === S.ENDED) {
        if (!usingLocal) next();
      }
    }

    function onYTError(e) {
      console.warn('[SORXTY] YouTube oynatma hatası:', e && e.data);
      if (!wantPlay) return;
      setPlayingUI(false);
      stopTicker();
      ytFailCount += 1;
      if (ytFailCount >= tracks.length) {
        wantPlay = false;
        SX.toast('Şarkılar oynatılamadı — YouTube bu videolara izin vermiyor olabilir.');
        return;
      }
      SX.toast('Bu şarkı oynatılamadı, sonrakine geçiliyor…');
      setTimeout(() => {
        if (wantPlay) selectTrack(idx + 1, true);
      }, 900);
    }

    /* ── İlerleme çubuğu ── */
    function getDuration() {
      if (usingLocal) return isFinite(audio.duration) ? audio.duration : 0;
      if (ytReady && ytPlayer) {
        try { return ytPlayer.getDuration() || 0; } catch (_) { /* yok */ }
      }
      return 0;
    }

    function seekRatio(ratio) {
      const dur = getDuration();
      if (!(dur > 0)) return;
      const target = clamp(ratio, 0, 1) * dur;
      if (usingLocal) {
        audio.currentTime = target;
      } else if (ytReady && ytPlayer) {
        try { ytPlayer.seekTo(target, true); } catch (_) { /* yok */ }
      }
      setProgress(target, dur);
    }

    function ratioFromEvent(e) {
      const r = prog.getBoundingClientRect();
      return clamp((e.clientX - r.left) / Math.max(1, r.width), 0, 1);
    }

    if (prog) {
      prog.addEventListener('pointerdown', (e) => {
        seeking = true;
        try { prog.setPointerCapture(e.pointerId); } catch (_) { /* yok */ }
        seekRatio(ratioFromEvent(e));
      });
      prog.addEventListener('pointermove', (e) => {
        if (seeking) seekRatio(ratioFromEvent(e));
      });
      const endSeek = () => { seeking = false; };
      prog.addEventListener('pointerup', endSeek);
      prog.addEventListener('pointercancel', endSeek);
      prog.addEventListener('keydown', (e) => {
        if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
        e.preventDefault();
        const dur = getDuration();
        if (!(dur > 0)) return;
        let cur = 0;
        if (usingLocal) cur = audio.currentTime || 0;
        else if (ytReady && ytPlayer) {
          try { cur = ytPlayer.getCurrentTime() || 0; } catch (_) { /* yok */ }
        }
        seekRatio((cur + (e.key === 'ArrowRight' ? 5 : -5)) / dur);
      });
    }

    /* ── Yerel ses olayları ── */
    audio.addEventListener('play', () => {
      if (!usingLocal) return;
      setPlayingUI(true);
      startTicker();
    });
    audio.addEventListener('pause', () => {
      if (!usingLocal) return;
      setPlayingUI(false);
      stopTicker();
    });
    audio.addEventListener('ended', () => {
      if (usingLocal) next();
    });
    audio.addEventListener('timeupdate', () => {
      if (!usingLocal || seeking) return;
      setProgress(audio.currentTime || 0, isFinite(audio.duration) ? audio.duration : 0);
    });
    audio.addEventListener('loadedmetadata', () => {
      if (!usingLocal) return;
      setProgress(audio.currentTime || 0, isFinite(audio.duration) ? audio.duration : 0);
    });

    /* ── Düğmeler ── */
    if (toggleBtn) toggleBtn.addEventListener('click', (e) => { e.stopPropagation(); toggle(); });
    if (nextBtn) nextBtn.addEventListener('click', (e) => { e.stopPropagation(); next(); });
    if (prevBtn) prevBtn.addEventListener('click', (e) => { e.stopPropagation(); prev(); });
    if (coverBtn) coverBtn.addEventListener('click', toggleDropdown);
    if (trackBtn) trackBtn.addEventListener('click', toggleDropdown);

    if (volSlider) {
      volSlider.addEventListener('input', () => {
        applyVolume(Number(volSlider.value) / 100);
        saveVolume();
      });
    }
    if (volBtn) {
      volBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleMute();
      });
    }

    document.addEventListener('click', (e) => {
      if (!(e.target instanceof Element)) return;
      if (!e.target.closest('#musicDock')) closeDropdown();
    });
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeDropdown();
    });

    /* Boşluk tuşu: oynat / duraklat (form alanları ve düğmeler hariç) */
    window.addEventListener('keydown', (e) => {
      if (e.code !== 'Space' && e.key !== ' ' && e.keyCode !== 32) return;
      if (document.body.classList.contains('site-locked') || e.repeat) return;
      const t = e.target;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'BUTTON' || t.tagName === 'A' || t.isContentEditable)) return;
      e.preventDefault();
      toggle();
    });

    /* ── Başlatma ── */
    applyVolume(vol);
    updateTrackUI(current());
    updateDropdownActive();
    buildDropdown();
    setProgress(0, 0);
    setPlayingUI(false);

    // Giriş perdesine tıklanınca müziği başlat (kullanıcı etkileşimi)
    SX.onEnter.push(() => play(true));

    // Oynatıcıyı önceden hazırla (ilk şarkıyı yüklemeden)
    ensureYTAPI();

    SX.audio = {
      toggle, play: () => play(true), pause, next, prev,
      isPlaying: () => !!SX.state.playing,
      currentIndex: () => idx,
      tracks
    };
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bootAudio);
  else bootAudio();
})();
