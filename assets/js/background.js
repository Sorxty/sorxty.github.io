/*
 * SORXTY — Arka plan motoru: Zodi4c tarzı monokrom takımyıldız ağı, yıldız
 * tozu, yüzen teknoloji baloncukları, kayan yıldızlar, tıklama dalgaları ve
 * şarkı ritmine göre atan alt ekolayzer.
 */
(function () {
  'use strict';

  const SX = window.SX;
  if (!SX) return;
  const { CFG, $, clamp, rand, prefersReduced } = SX;
  const TAU = Math.PI * 2;

  /* ══════════════ ARKA PLAN TUVALİ ══════════════ */
  function initBackground() {
    const canvas = $('#bgCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const reduced = prefersReduced();

    let W = window.innerWidth;
    let H = window.innerHeight;
    let DPR = 1;

    let ambient = [];
    let dust = [];
    let techs = [];
    const ripples = [];
    const sparks = [];
    const meteors = [];
    const mouse = { x: -9999, y: -9999 };
    const techList = Array.isArray(CFG.tech) ? CFG.tech.slice() : [];

    const normalizePreset = (name) => (name === 'dna' ? 'network' : ['network', 'stars', 'mist'].includes(name) ? name : 'network');
    let preset = normalizePreset(SX.state.bgPreset);
    let phase = 0;
    let last = performance.now();
    let nextMeteor = performance.now() + 6000;
    const exclusion = { x1: 0, x2: 0, y1: 0, y2: 0 };

    const AMBIENT_CONN = 118;
    const MOUSE_CONN = 160;

    /* ── Oluşturucular ── */
    function newAmbient(x, y) {
      const ang = rand(0, TAU);
      const sp = rand(0.06, 0.28);
      return {
        x: x === undefined ? rand(0, W) : x,
        y: y === undefined ? rand(0, H) : y,
        vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp,
        baseVx: Math.cos(ang) * sp, baseVy: Math.sin(ang) * sp,
        r: rand(0.85, 1.85), big: Math.random() < 0.2,
        ph: rand(0, TAU), sp2: rand(0.01, 0.028),
        tw: rand(0, TAU), twSp: rand(0.02, 0.05)
      };
    }

    function buildAmbient() {
      const stars = preset === 'stars';
      const n = reduced ? 26 : clamp(Math.floor((W * H) / (stars ? 10500 : 13000)), stars ? 44 : 34, stars ? 104 : 88);
      ambient = [];
      for (let i = 0; i < n; i++) ambient.push(newAmbient());
    }

    function buildDust() {
      dust = [];
      if (reduced) return;
      const n = clamp(Math.floor((W * H) / 7200), 80, preset === 'stars' ? 210 : 150);
      for (let i = 0; i < n; i++) {
        dust.push({
          x: rand(0, W), y: rand(0, H),
          r: rand(0.35, 1.25),
          vx: rand(-0.05, 0.05), vy: rand(-0.03, 0.05),
          ph: rand(0, TAU), sp: rand(0.5, 1.8),
          a: rand(0.12, 0.5) * (preset === 'stars' ? 1.25 : 1)
        });
      }
    }

    function newTech(initial) {
      const tech = techList[Math.floor(Math.random() * techList.length)];
      let x = 0;
      let y = 0;
      let tries = 0;
      const minX = 76;
      const maxX = Math.max(minX + 10, W - 150);
      const minY = 60;
      const maxY = Math.max(minY + 10, H - 56);
      do {
        x = rand(minX, maxX);
        y = rand(minY, maxY);
        tries += 1;
      } while (
        tries < 14 && W > 980 &&
        x > exclusion.x1 && x < exclusion.x2 && y > exclusion.y1 && y < exclusion.y2
      );
      const ang = rand(0, TAU);
      const sp = reduced ? 0.012 : rand(0.03, 0.085);
      return {
        tech, x, y,
        vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp,
        baseVx: Math.cos(ang) * sp, baseVy: Math.sin(ang) * sp,
        life: initial ? rand(0, 520) : 0,
        maxLife: rand(560, 940),
        alpha: 0, w: 64,
        wob: rand(0, TAU), wobSp: rand(0.003, 0.007)
      };
    }

    function buildTechs() {
      techs = [];
      if (!techList.length) return;
      const count = reduced ? 4 : clamp(Math.floor(W / 95), 6, 13);
      const cw = Math.min(740, W * 0.94) + 70;
      const ch = 450;
      exclusion.x1 = (W - cw) / 2;
      exclusion.x2 = (W + cw) / 2;
      exclusion.y1 = (H - ch) / 2;
      exclusion.y2 = (H + ch) / 2;
      for (let i = 0; i < count; i++) techs.push(newTech(true));
    }

    function resize() {
      DPR = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = Math.round(W * DPR);
      canvas.height = Math.round(H * DPR);
      canvas.style.width = `${W}px`;
      canvas.style.height = `${H}px`;
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      buildAmbient();
      buildDust();
      buildTechs();
    }

    /* ── Çizim: yıldız tozu ── */
    function drawDust(tSec, dim) {
      for (const d of dust) {
        const a = d.a * (0.55 + 0.45 * Math.sin(d.ph + tSec * d.sp)) * dim;
        if (a <= 0.01) continue;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, TAU);
        ctx.fillStyle = `rgba(255, 255, 255, ${a.toFixed(3)})`;
        ctx.fill();
      }
    }

    function updateDust(k) {
      for (const d of dust) {
        d.x += d.vx * k;
        d.y += d.vy * k;
        if (d.x < -4) d.x = W + 4;
        else if (d.x > W + 4) d.x = -4;
        if (d.y < -4) d.y = H + 4;
        else if (d.y > H + 4) d.y = -4;
      }
    }

    /* ── Çizim: takımyıldız düğümleri ── */
    function updateAmbient(k) {
      for (const n of ambient) {
        n.ph += n.sp2 * k;
        n.tw += n.twSp * k;
        n.x += (n.vx + Math.cos(n.ph) * 0.1) * k;
        n.y += (n.vy + Math.sin(n.ph) * 0.1) * k;

        const padE = 24;
        if (n.x < -padE) n.x = W + padE;
        else if (n.x > W + padE) n.x = -padE;
        if (n.y < -padE) n.y = H + padE;
        else if (n.y > H + padE) n.y = -padE;

        // Fare itmesi
        const dx = n.x - mouse.x;
        const dy = n.y - mouse.y;
        const dist = Math.hypot(dx, dy) || 1;
        if (dist < 130) {
          const f = (130 - dist) / 130;
          n.vx += (dx / dist) * f * 0.55 * k;
          n.vy += (dy / dist) * f * 0.55 * k;
        }

        // Tıklama dalgası itmesi
        for (const r of ripples) {
          const rx = n.x - r.x;
          const ry = n.y - r.y;
          const rd = Math.hypot(rx, ry) || 1;
          const diff = Math.abs(rd - r.radius);
          if (diff < 55) {
            const push = (1 - diff / 55) * 1.15 * k;
            n.vx += (rx / rd) * push;
            n.vy += (ry / rd) * push;
          }
        }

        n.vx += (n.baseVx - n.vx) * 0.025 * k;
        n.vy += (n.baseVy - n.vy) * 0.025 * k;
      }
    }

    function drawAmbient(bass, dim) {
      ctx.lineWidth = 1.05 + bass * 0.45;
      for (let i = 0; i < ambient.length; i++) {
        const a = ambient[i];
        for (let j = i + 1; j < ambient.length; j++) {
          const b = ambient[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          if (Math.abs(dx) > AMBIENT_CONN || Math.abs(dy) > AMBIENT_CONN) continue;
          const dist = Math.hypot(dx, dy);
          if (dist < AMBIENT_CONN) {
            const shimmer = 0.86 + 0.14 * Math.sin(a.ph + b.ph + phase * 4);
            const alpha = Math.min(0.7, (1 - dist / AMBIENT_CONN) * (0.34 + bass * 0.24)) * dim * shimmer;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
            ctx.stroke();
          }
        }
        // Fare bağlantıları
        const mdx = a.x - mouse.x;
        const mdy = a.y - mouse.y;
        const md = Math.hypot(mdx, mdy);
        if (md < MOUSE_CONN) {
          const alpha = (1 - md / MOUSE_CONN) * 0.45 * dim;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.strokeStyle = `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 1.2;
          ctx.stroke();
          ctx.lineWidth = 1.05 + bass * 0.45;
        }
      }

      for (const n of ambient) {
        const tw = 0.72 + 0.28 * Math.sin(n.tw);
        const rr = (n.r + bass * 0.5) * (n.big ? 1.3 : 1);

        // Parlak düğümlerde yumuşak hale
        if (n.big && dim > 0.5) {
          const halo = rr * 7 + bass * 10;
          const ha = (0.15 + bass * 0.1) * tw * dim;
          const g = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, halo);
          g.addColorStop(0, `rgba(255, 255, 255, ${ha.toFixed(3)})`);
          g.addColorStop(0.45, `rgba(215, 220, 235, ${(ha * 0.35).toFixed(3)})`);
          g.addColorStop(1, 'rgba(255, 255, 255, 0)');
          ctx.beginPath();
          ctx.arc(n.x, n.y, halo, 0, TAU);
          ctx.fillStyle = g;
          ctx.fill();
        }

        const alpha = Math.min(0.92, (n.big ? 0.64 : 0.42) + bass * 0.3) * tw * dim;
        ctx.beginPath();
        ctx.arc(n.x, n.y, rr, 0, TAU);
        ctx.fillStyle = `rgba(226, 231, 242, ${alpha.toFixed(3)})`;
        ctx.fill();
      }
    }

    /* ── Çizim: tıklama kıvılcımları ── */
    function updateSparks(k) {
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.x += s.vx * k;
        s.y += s.vy * k;
        s.vx *= Math.pow(0.965, k);
        s.vy *= Math.pow(0.965, k);
        s.life -= s.decay * k;
        if (s.life <= 0) sparks.splice(i, 1);
      }
    }

    function drawSparks() {
      for (const s of sparks) {
        ctx.beginPath();
        ctx.arc(s.x, s.y, Math.max(0.4, s.r * s.life), 0, TAU);
        ctx.fillStyle = `rgba(255, 255, 255, ${(s.life * 0.85).toFixed(3)})`;
        ctx.fill();
      }
    }

    /* ── Çizim: teknoloji baloncukları ── */
    function drawTechs(k) {
      if (!techs.length) return;
      ctx.textBaseline = 'middle';
      for (const t of techs) {
        t.life += k;
        t.wob += t.wobSp * k;
        t.x += (t.vx + Math.sin(t.wob) * 0.035) * k;
        t.y += (t.vy + Math.cos(t.wob * 0.8) * 0.035) * k;

        const minX = 40;
        const maxX = W - 132;
        const minY = 30;
        const maxY = H - 34;
        if (t.x < minX) { t.x = minX; t.vx = Math.abs(t.vx); }
        else if (t.x > maxX) { t.x = maxX; t.vx = -Math.abs(t.vx); }
        if (t.y < minY) { t.y = minY; t.vy = Math.abs(t.vy); }
        else if (t.y > maxY) { t.y = maxY; t.vy = -Math.abs(t.vy); }

        const progress = t.life / t.maxLife;
        if (progress < 0.12) t.alpha = progress / 0.12;
        else if (progress > 0.86) t.alpha = (1 - progress) / 0.14;
        else t.alpha = 1;

        if (t.life >= t.maxLife) {
          Object.assign(t, newTech(false));
          continue;
        }

        const c = t.tech.color || '#8b9cff';
        const hovered =
          mouse.x >= t.x - 16 && mouse.x <= t.x + 16 + t.w &&
          mouse.y >= t.y - 15 && mouse.y <= t.y + 15;

        ctx.save();
        ctx.globalAlpha = Math.max(0, t.alpha) * (hovered ? 1 : 0.86);

        if (hovered) {
          ctx.beginPath();
          ctx.arc(t.x, t.y, 9, 0, TAU);
          ctx.strokeStyle = c;
          ctx.lineWidth = 1.1;
          ctx.globalAlpha *= 0.55;
          ctx.stroke();
          ctx.globalAlpha /= 0.55;
        }

        ctx.shadowBlur = hovered ? 22 : 10;
        ctx.shadowColor = c;
        ctx.beginPath();
        ctx.arc(t.x, t.y, hovered ? 3.4 : 2.5, 0, TAU);
        ctx.fillStyle = c;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(t.x, t.y, hovered ? 6.4 : 4.8, 0, TAU);
        ctx.strokeStyle = c;
        ctx.lineWidth = hovered ? 1.2 : 0.8;
        ctx.stroke();

        ctx.font = `${hovered ? 600 : 500} ${hovered ? 10.5 : 9.5}px "JetBrains Mono", ui-monospace, monospace`;
        ctx.shadowBlur = hovered ? 10 : 4;
        ctx.shadowColor = hovered ? c : 'rgba(255,255,255,0.35)';
        ctx.fillStyle = hovered ? '#ffffff' : 'rgba(255,255,255,0.86)';
        ctx.fillText(t.tech.name, t.x + 9, t.y + 0.5);
        t.w = ctx.measureText(t.tech.name).width;
        ctx.restore();
      }
    }

    /* ── Kayan yıldızlar ── */
    function updateMeteors(now) {
      if (reduced || preset === 'mist') {
        meteors.length = 0;
        return;
      }
      if (now >= nextMeteor) {
        nextMeteor = now + 9000 + Math.random() * 6000;
        const fromLeft = Math.random() > 0.35;
        meteors.push({
          x: fromLeft ? Math.random() * W * 0.6 : W * 0.4 + Math.random() * W * 0.6,
          y: -24,
          vx: (fromLeft ? 1 : -1) * (7 + Math.random() * 4.5),
          vy: 4.4 + Math.random() * 3,
          len: 70 + Math.random() * 55,
          alpha: 0.85
        });
      }
      for (let i = meteors.length - 1; i >= 0; i--) {
        const m = meteors[i];
        m.x += m.vx;
        m.y += m.vy;
        m.alpha -= 0.012;
        if (m.alpha <= 0 || m.y > H + 70 || m.x < -140 || m.x > W + 140) {
          meteors.splice(i, 1);
          continue;
        }
        const mag = Math.hypot(m.vx, m.vy) || 1;
        const tx = m.x - (m.vx / mag) * m.len;
        const ty = m.y - (m.vy / mag) * m.len;
        const grad = ctx.createLinearGradient(m.x, m.y, tx, ty);
        grad.addColorStop(0, `rgba(255,255,255,${m.alpha.toFixed(3)})`);
        grad.addColorStop(0.4, `rgba(180,235,255,${(m.alpha * 0.5).toFixed(3)})`);
        grad.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.beginPath();
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(tx, ty);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
    }

    /* ── Şarkı ritmi: BPM + oynatma zamanından vuruş zarfı ── */
    function beatEnvelope(st, now) {
      if (!st.playing) return 0;
      const bpm = clamp(Number(st.bpm) || 142, 60, 200);
      const beatLen = 60 / bpm;
      const off = Number(st.beatOffset) || 0;
      const age = st.musicTimeAt ? Math.max(0, Math.min(0.6, (now - st.musicTimeAt) / 1000)) : 0;
      const songTime = (st.musicTime || 0) + age - off;
      const pos = ((songTime / beatLen) % 1 + 1) % 1;
      return Math.pow(1 - pos, 2.4);
    }

    /* ── Ana döngü ── */
    function frame(now) {
      requestAnimationFrame(frame);
      if (document.hidden) { last = now; return; }
      const dt = Math.min(48, Math.max(1, now - last));
      last = now;
      const k = dt / 16.67;
      const tSec = now * 0.001;

      const st = SX.state;
      let bass = st.bass || 0;
      if (st.playing) bass = clamp(0.18 + beatEnvelope(st, now) * 0.62 + (st.bass || 0) * 0.25, 0, 1);
      phase += (0.00042 + bass * 0.0007) * dt;

      ctx.clearRect(0, 0, W, H);

      const isMist = preset === 'mist';
      const fade = reduced ? 1 : Math.min(1, (now - (frame.t0 || (frame.t0 = now))) / 1400);
      ctx.globalAlpha = fade;

      drawDust(tSec, isMist ? 0.55 : 1);
      updateDust(k);
      updateAmbient(k);
      drawAmbient(bass, isMist ? 0.34 : 1);

      // Dalgalar
      for (let i = ripples.length - 1; i >= 0; i--) {
        const r = ripples[i];
        r.radius += 6.2 * k;
        r.alpha *= Math.pow(0.955, k);
        if (r.alpha < 0.02 || r.radius > r.max) { ripples.splice(i, 1); continue; }
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255, 255, 255, ${(r.alpha * 0.9).toFixed(3)})`;
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }

      updateSparks(k);
      drawSparks();

      if (!isMist) drawTechs(k);
      updateMeteors(now);

      ctx.globalAlpha = 1;
    }

    /* ── Olaylar ── */
    window.addEventListener('resize', () => {
      clearTimeout(resize._t);
      resize._t = setTimeout(resize, 140);
    });
    window.addEventListener('mousemove', (e) => { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
    window.addEventListener('mouseout', (e) => { if (!e.relatedTarget) { mouse.x = -9999; mouse.y = -9999; } });
    window.addEventListener('blur', () => { mouse.x = -9999; mouse.y = -9999; });

    resize();
    requestAnimationFrame(frame);

    /* ── Dışa açılan API ── */
    SX.bg = {
      setPreset(name) {
        preset = normalizePreset(name);
        SX.state.bgPreset = preset;
        if (preset === 'mist') meteors.length = 0;
        buildAmbient();
        buildDust();
      },
      ripple(x, y) {
        if (reduced) return;
        ripples.push({ x, y, radius: 8, max: 260, alpha: 0.5 });
        if (ripples.length > 6) ripples.shift();
        const burst = preset === 'mist' ? 5 : 10;
        for (let i = 0; i < burst; i++) {
          const ang = rand(0, TAU);
          const sp = rand(1.1, 3.4);
          sparks.push({
            x, y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp,
            life: 1, decay: rand(0.02, 0.038), r: rand(0.8, 1.9)
          });
        }
        if (sparks.length > 90) sparks.splice(0, sparks.length - 90);
      },
      hitTech(x, y) {
        if (preset === 'mist') return null;
        for (const t of techs) {
          if (t.alpha > 0.15 && x >= t.x - 13 && x <= t.x + 12 + t.w + 10 && y >= t.y - 13 && y <= t.y + 13) {
            return t.tech;
          }
        }
        return null;
      }
    };
    if (SX.state.bgPreset) preset = normalizePreset(SX.state.bgPreset);
  }

  /* ══════════════ ALT EKOLAYZER (şarkı ritmiyle senkron) ══════════════ */
  function initVisualizer() {
    const canvas = $('#visualizerCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const TAU = Math.PI * 2;
    let W = 0;
    let H = 48;
    let count = 0;
    let bars = [];
    let shape = [];

    function resize() {
      const DPR = Math.min(window.devicePixelRatio || 1, 2);
      W = canvas.clientWidth || window.innerWidth;
      H = canvas.clientHeight || 48;
      canvas.width = Math.round(W * DPR);
      canvas.height = Math.round(H * DPR);
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    }
    resize();
    window.addEventListener('resize', resize);

    /* Her bar için sabit karakter: merkeze yakınlık, kendi ağırlığı ve salınım evresi.
       Böylece çubuklar Zodi4c'deki gibi dalgalı bir spektrum silueti oluşturur;
       hepsi birlikte vuruşta zıplayıp vuruşlar arasında söner. */
    function buildShape(n) {
      count = n;
      bars = new Array(n).fill(2);
      shape = new Array(n);
      const half = Math.max(1, (n - 1) / 2);
      let seed = 20261;
      const rnd = () => {
        seed = (seed * 1664525 + 1013904223) >>> 0;
        return seed / 4294967296;
      };
      for (let i = 0; i < n; i++) {
        const dist = Math.min(1, Math.abs(i - half) / half); // 0: merkez, 1: kenar
        shape[i] = {
          dist,
          fall: Math.pow(1 - dist, 0.62),
          w: 0.42 + 0.58 * rnd(),
          ph: rnd() * TAU,
          speed: 0.72 + 0.56 * rnd()
        };
      }
    }

    const wrap = (v) => ((v % 1) + 1) % 1;

    function frame(now) {
      requestAnimationFrame(frame);
      if (document.hidden || !W) return;
      const t = now * 0.001;
      ctx.clearRect(0, 0, W, H);

      const st = SX.state;
      const bw = 3;
      const gap = 3.5;
      const step = bw + gap;
      const n = Math.max(10, Math.floor(W / step));
      const startX = (W - (n * step - gap)) / 2;
      if (n !== count) buildShape(n);

      /* Ritim: parçanın BPM'i + gerçek oynatma zamanı.
         Her vuruşta (kick) barlar merkezden kenara yayılan bir dalgayla zıplar,
         sekizlik vuruşta kısa bir ikinci zıplama olur, vuruşlar arasında söner. */
      const playing = !!st.playing;
      const bpm = clamp(Number(st.bpm) || 142, 60, 200);
      const beatLen = 60 / bpm;
      const eighthLen = beatLen * 0.5;
      const off = Number(st.beatOffset) || 0;
      let songTime = 0;
      let beatPos = 0;
      if (playing) {
        const age = st.musicTimeAt ? Math.max(0, Math.min(0.6, (now - st.musicTimeAt) / 1000)) : 0;
        songTime = (st.musicTime || 0) + age - off;
        beatPos = songTime / beatLen;
      }
      const barPulse = playing ? 0.9 + 0.1 * Math.sin(beatPos * Math.PI * 0.5) : 0;

      for (let i = 0; i < n; i++) {
        const s = shape[i];
        let target;
        if (playing) {
          const lag = s.dist * 0.05; // merkezden kenara yayılma gecikmesi (sn)
          const kick = Math.pow(1 - wrap((songTime - lag) / beatLen), 3.1);
          const ghost = Math.pow(1 - wrap((songTime - lag) / (beatLen * 2)), 3.4) * 0.26;
          const hat = Math.pow(1 - wrap((songTime - lag * 0.6) / eighthLen), 5) * 0.34;
          const wob = 0.5 + 0.5 * Math.sin(s.ph + beatPos * Math.PI * s.speed);
          const jump =
            kick * (0.34 + 0.66 * s.w) * (0.55 + 0.45 * s.fall) +
            ghost * s.fall * (0.4 + 0.6 * s.w) +
            hat * (0.3 + 0.7 * s.dist) * (0.6 + 0.4 * s.w);
          target = (0.1 + 0.07 * s.fall + jump * (0.66 + 0.34 * wob)) * barPulse;
          target += 0.06 * s.fall * s.fall * (0.6 + 0.4 * wob);
        } else {
          target = 0.05 + 0.035 * s.fall + 0.012 * Math.sin(t * 1.2 + i * 0.35);
        }
        target = clamp(target, 0, 1);
        // Yükselme hızlı, düşme biraz daha yumuşak
        bars[i] += (target - bars[i]) * (target > bars[i] ? 0.62 : 0.4);
        const v = clamp(bars[i], 0, 1);
        const h = 2 + v * (H - 6);
        const x = startX + i * step;
        const y = H - h;
        const alpha = playing ? (0.16 + v * 0.84) : (0.08 + v * 0.3);
        ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(1, alpha).toFixed(2)})`;
        ctx.beginPath();
        if (ctx.roundRect) {
          ctx.roundRect(x, y, bw, h, 1.5);
          ctx.fill();
        } else {
          ctx.fillRect(x, y, bw, h);
        }
      }
    }
    requestAnimationFrame(frame);
  }

  function boot() {
    initBackground();
    initVisualizer();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
