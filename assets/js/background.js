/*
 * SORXTY — Arka plan motoru: takımyıldız düğümleri, DNA sarmalı, yüzen
 * teknoloji baloncukları, kayan yıldızlar, tıklama dalgaları ve ekolayzer.
 */
(function () {
  'use strict';

  const SX = window.SX;
  if (!SX) return;
  const { CFG, $, clamp, rand, prefersReduced } = SX;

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
    let helix = [];
    let techs = [];
    const ripples = [];
    const meteors = [];
    const mouse = { x: -9999, y: -9999 };
    const techList = Array.isArray(CFG.tech) ? CFG.tech.slice() : [];

    let preset = SX.state.bgPreset || 'dna';
    let phase = 0;
    let last = performance.now();
    let nextMeteor = performance.now() + 6000;
    const exclusion = { x1: 0, x2: 0, y1: 0, y2: 0 };

    const AMBIENT_CONN = 112;
    const MOUSE_CONN = 150;
    const HELIX_AMP = () => Math.min(86, W * 0.07);

    /* ── Oluşturucular ── */
    function newAmbient(x, y) {
      const ang = rand(0, Math.PI * 2);
      const sp = rand(0.06, 0.28);
      return {
        x: x === undefined ? rand(0, W) : x,
        y: y === undefined ? rand(0, H) : y,
        vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp,
        baseVx: Math.cos(ang) * sp, baseVy: Math.sin(ang) * sp,
        r: rand(0.8, 2.1), ph: rand(0, Math.PI * 2), sp2: rand(0.01, 0.028)
      };
    }

    function buildAmbient() {
      const n = reduced ? 26 : clamp(Math.floor((W * H) / 16000), 30, 74);
      ambient = [];
      for (let i = 0; i < n; i++) ambient.push(newAmbient());
    }

    function buildHelix() {
      helix = [];
      const steps = 34;
      const top = -24;
      const step = (H + 48) / steps;
      for (let i = 0; i <= steps; i++) {
        helix.push({ i, y: top + i * step, x1: 0, x2: 0, z: 0 });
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
      const ang = rand(0, Math.PI * 2);
      const sp = reduced ? 0.012 : rand(0.03, 0.085);
      return {
        tech, x, y,
        vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp,
        baseVx: Math.cos(ang) * sp, baseVy: Math.sin(ang) * sp,
        life: initial ? rand(0, 520) : 0,
        maxLife: rand(560, 940),
        alpha: 0, w: 64,
        wob: rand(0, Math.PI * 2), wobSp: rand(0.003, 0.007)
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
      buildHelix();
      buildTechs();
    }

    /* ── Çizim: DNA sarmalı ── */
    function drawHelix(pal, bass) {
      const amp = HELIX_AMP();
      const cx = W / 2;

      for (const p of helix) {
        const ang = p.i * 0.52 + phase;
        const s = Math.sin(ang);
        p.x1 = cx + s * amp;
        p.x2 = cx - s * amp;
        p.z = Math.cos(ang);
      }

      ctx.lineCap = 'round';

      // İki iplikçik
      for (let k = 0; k < 2; k++) {
        ctx.beginPath();
        for (let i = 0; i < helix.length; i++) {
          const p = helix[i];
          const x = k === 0 ? p.x1 : p.x2;
          if (i === 0) ctx.moveTo(x, p.y);
          else ctx.lineTo(x, p.y);
        }
        ctx.strokeStyle = `rgba(${pal.b.join(',')}, ${(0.22 + bass * 0.16).toFixed(3)})`;
        ctx.lineWidth = 1.25 + bass * 0.9;
        ctx.stroke();
      }

      // Basamaklar (rungs)
      ctx.lineWidth = 1;
      for (let i = 0; i < helix.length; i += 2) {
        const p = helix[i];
        if (Math.abs(p.x1 - p.x2) < 3) continue;
        const depth = 1 - Math.abs(p.z);
        const a = 0.05 + (1 - depth) * 0.09;
        const grad = ctx.createLinearGradient(p.x1, p.y, p.x2, p.y);
        grad.addColorStop(0, `rgba(255,255,255,${(a + 0.08).toFixed(3)})`);
        grad.addColorStop(1, `rgba(${pal.b.join(',')},${(a + 0.1).toFixed(3)})`);
        ctx.beginPath();
        ctx.moveTo(p.x1, p.y);
        ctx.lineTo(p.x2, p.y);
        ctx.strokeStyle = grad;
        ctx.stroke();
      }

      // Düğüm noktaları
      for (const p of helix) {
        const pairs = [[p.x1, p.z, 0], [p.x2, -p.z, 1]];
        for (const [x, z, strand] of pairs) {
          const rr = Math.max(0.7, 1.4 + (z + 1) * 0.75 + bass * 1.3);
          const a = Math.min(0.95, 0.3 + (z + 1) * 0.3 + bass * 0.15);
          ctx.beginPath();
          ctx.arc(x, p.y, rr, 0, Math.PI * 2);
          ctx.fillStyle = strand === 0
            ? `rgba(255,255,255,${a.toFixed(3)})`
            : `rgba(${pal.b.join(',')},${(a * 0.9).toFixed(3)})`;
          ctx.fill();
        }
      }
    }

    /* ── Çizim: takımyıldız düğümleri ── */
    function updateAmbient(k) {
      for (const n of ambient) {
        n.ph += n.sp2 * k;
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

    function drawAmbient(pal, bass, dim) {
      ctx.lineWidth = 1.05 + bass * 0.5;
      for (let i = 0; i < ambient.length; i++) {
        const a = ambient[i];
        for (let j = i + 1; j < ambient.length; j++) {
          const b = ambient[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          if (Math.abs(dx) > AMBIENT_CONN || Math.abs(dy) > AMBIENT_CONN) continue;
          const dist = Math.hypot(dx, dy);
          if (dist < AMBIENT_CONN) {
            const alpha = (1 - dist / AMBIENT_CONN) * (0.32 + bass * 0.22) * dim;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = `rgba(210,220,255,${alpha.toFixed(3)})`;
            ctx.stroke();
          }
        }
        // Fare bağlantıları
        const mdx = a.x - mouse.x;
        const mdy = a.y - mouse.y;
        const md = Math.hypot(mdx, mdy);
        if (md < MOUSE_CONN) {
          const alpha = (1 - md / MOUSE_CONN) * 0.42 * dim;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.strokeStyle = `rgba(${pal.b.join(',')},${alpha.toFixed(3)})`;
          ctx.lineWidth = 1.1;
          ctx.stroke();
          ctx.lineWidth = 1.05 + bass * 0.5;
        }
      }

      for (const n of ambient) {
        const rr = n.r + bass * 0.8;
        ctx.beginPath();
        ctx.arc(n.x, n.y, rr, 0, Math.PI * 2);
        const a = Math.min(0.85, (0.42 + bass * 0.3) * dim);
        ctx.fillStyle = `rgba(222,228,246,${a.toFixed(3)})`;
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
          ctx.arc(t.x, t.y, 9, 0, Math.PI * 2);
          ctx.strokeStyle = c;
          ctx.lineWidth = 1.1;
          ctx.globalAlpha *= 0.55;
          ctx.stroke();
          ctx.globalAlpha /= 0.55;
        }

        ctx.shadowBlur = hovered ? 22 : 10;
        ctx.shadowColor = c;
        ctx.beginPath();
        ctx.arc(t.x, t.y, hovered ? 3.4 : 2.5, 0, Math.PI * 2);
        ctx.fillStyle = c;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(t.x, t.y, hovered ? 6.4 : 4.8, 0, Math.PI * 2);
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

    /* ── Ana döngü ── */
    function frame(now) {
      requestAnimationFrame(frame);
      if (document.hidden) { last = now; return; }
      const dt = Math.min(48, Math.max(1, now - last));
      last = now;
      const k = dt / 16.67;

      const st = SX.state;
      const pal = st.palette;
      const bass = st.bass || 0;
      phase += (0.00042 + bass * 0.0007) * dt;

      ctx.clearRect(0, 0, W, H);

      const isMist = preset === 'mist';
      const isDna = preset === 'dna';
      const fade = reduced ? 1 : Math.min(1, (now - (frame.t0 || (frame.t0 = now))) / 1400);
      ctx.globalAlpha = fade;

      if (isDna) drawHelix(pal, bass);

      updateAmbient(k);

      // Dalgalar
      for (let i = ripples.length - 1; i >= 0; i--) {
        const r = ripples[i];
        r.radius += 6.2 * k;
        r.alpha *= Math.pow(0.955, k);
        if (r.alpha < 0.02 || r.radius > r.max) { ripples.splice(i, 1); continue; }
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${pal.b.join(',')},${r.alpha.toFixed(3)})`;
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }

      drawAmbient(pal, bass, isMist ? 0.34 : 1);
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
        preset = name;
        if (name === 'mist') meteors.length = 0;
      },
      ripple(x, y) {
        if (reduced) return;
        ripples.push({ x, y, radius: 8, max: 250, alpha: 0.5 });
        if (ripples.length > 6) ripples.shift();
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
    if (SX.state.bgPreset) preset = SX.state.bgPreset;
  }

  /* ══════════════ ALT EKOLAYZER ══════════════ */
  function initVisualizer() {
    const canvas = $('#visualizerCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let W = 0;
    let H = 48;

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

    function frame(now) {
      requestAnimationFrame(frame);
      if (document.hidden || !W) return;
      const t = now * 0.001;
      ctx.clearRect(0, 0, W, H);

      const st = SX.state;
      const pal = st.palette;
      const spec = st.spectrum;
      const bw = 4;
      const gap = 3;
      const step = bw + gap;
      const count = Math.max(10, Math.floor(W / step));
      const startX = (W - (count * step - gap)) / 2;
      const half = (count - 1) / 2;

      for (let i = 0; i < count; i++) {
        const m = Math.round(Math.abs(i - half));
        const bias = 1 - m / (half + 1);
        let v;
        if (spec && st.playing) {
          const idx = Math.min(spec.length - 1, Math.floor(Math.pow(m / (half + 1), 1.5) * spec.length * 0.62));
          v = (spec[idx] || 0) / 255;
          v = v * (0.5 + bias * 0.5);
        } else {
          v = 0.05 + 0.06 * bias + 0.03 * Math.sin(t * 1.3 + i * 0.4) + 0.02 * Math.sin(t * 0.6 + i * 0.95);
        }
        v = clamp(v, 0, 1);
        const h = 2 + v * (H - 10);
        const x = startX + i * step;
        const y = H - h;
        ctx.fillStyle = `rgba(${pal.a.join(',')}, ${(0.16 + v * 0.5).toFixed(3)})`;
        ctx.beginPath();
        if (ctx.roundRect) {
          ctx.roundRect(x, y, bw, h, 2);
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
