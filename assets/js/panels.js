/*
 * SORXTY — Paneller: projeler çekmecesi, yetenekler çekmecesi ve
 * etkileşimli terminal.
 */
(function () {
  'use strict';

  const SX = window.SX;
  if (!SX) return;
  const { CFG, $, $$, escapeHtml } = SX;

  /* ══════════════ PROJELER ÇEKMECESİ ══════════════ */
  function initProjects() {
    const drawer = $('#projectsDrawer');
    const split = $('#projectsSplit');
    const handle = $('#projectsHandle');
    const closeBtn = $('#projectsClose');
    if (!drawer || !split) return;

    const projects = Array.isArray(CFG.projects) ? CFG.projects : [];
    split.innerHTML = '';

    projects.forEach((p, i) => {
      const num = String(i + 1).padStart(2, '0');
      const hasUrl = Boolean(p.url && String(p.url).trim());
      const node = document.createElement(hasUrl ? 'a' : 'div');
      node.className = `project-panel${hasUrl ? '' : ' is-static'}`;
      if (hasUrl) {
        node.href = p.url;
        node.target = '_blank';
        node.rel = 'noopener noreferrer';
        node.dataset.external = '';
      }
      node.innerHTML = `
        <span class="project-num" aria-hidden="true">${num}</span>
        <div class="project-content">
          <div class="project-meta">
            ${p.lang ? `<span class="project-pill lang">${escapeHtml(p.lang)}</span>` : ''}
            ${p.stars !== undefined ? `<span class="project-pill">★ ${Number(p.stars) || 0}</span>` : ''}
          </div>
          <h2 class="project-title">${escapeHtml(p.title || 'Proje')}</h2>
          <p class="project-desc">${escapeHtml(p.desc || '')}</p>
          <span class="project-cta">${hasUrl ? 'projeyi aç' : 'bağlantı yakında'} ${SX.social.icon('ic-arrow-right')}</span>
        </div>`;
      split.appendChild(node);
    });

    if (!projects.length) {
      split.innerHTML = '<div class="project-panel is-static"><div class="project-content"><h2 class="project-title">Henüz proje yok</h2><p class="project-desc">config.js dosyasındaki projects listesine projelerini ekle.</p></div></div>';
    }

    function open() {
      if (SX.skills && SX.skills.close) SX.skills.close();
      drawer.classList.add('open');
      drawer.setAttribute('aria-hidden', 'false');
    }
    function close() {
      drawer.classList.remove('open');
      drawer.setAttribute('aria-hidden', 'true');
    }
    function toggle() {
      if (drawer.classList.contains('open')) close(); else open();
    }

    if (handle) handle.addEventListener('click', open);
    if (closeBtn) closeBtn.addEventListener('click', close);
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && drawer.classList.contains('open')) close();
    });

    SX.projects = { open, close, toggle };
  }

  /* ══════════════ YETENEKLER ÇEKMECESİ ══════════════ */
  function initSkills() {
    const drawer = $('#skillsDrawer');
    const list = $('#skillsList');
    const handle = $('#skillsHandle');
    const closeBtn = $('#skillsClose');
    if (!drawer || !list) return;

    const skills = Array.isArray(CFG.skills) ? CFG.skills : [];
    list.innerHTML = '';

    skills.forEach((s) => {
      const level = Math.max(0, Math.min(100, Number(s.level) || 0));
      const item = document.createElement('div');
      item.className = 'skill';
      item.style.setProperty('--skill-c', s.color || '#8b9cff');
      item.innerHTML = `
        <div class="skill-top">
          <span class="skill-name"><span class="skill-dot"></span>${escapeHtml(s.name || 'Yetenek')}</span>
          <span class="skill-pct">${level}%</span>
        </div>
        <div class="skill-bar"><div class="skill-fill" data-level="${level}"></div></div>
        ${s.desc ? `<p class="skill-desc">${escapeHtml(s.desc)}</p>` : ''}
        ${Array.isArray(s.tags) && s.tags.length
          ? `<div class="skill-tags">${s.tags.map((t) => `<span class="skill-tag">${escapeHtml(t)}</span>`).join('')}</div>`
          : ''}`;
      list.appendChild(item);
    });

    function animateBars() {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          $$('.skill-fill', list).forEach((f) => { f.style.width = `${f.dataset.level || 0}%`; });
        });
      });
    }

    function open() {
      if (SX.projects && SX.projects.close) SX.projects.close();
      drawer.classList.add('open');
      drawer.setAttribute('aria-hidden', 'false');
      animateBars();
    }
    function close() {
      drawer.classList.remove('open');
      drawer.setAttribute('aria-hidden', 'true');
      $$('.skill-fill', list).forEach((f) => { f.style.width = '0%'; });
    }
    function toggle() {
      if (drawer.classList.contains('open')) close(); else open();
    }

    if (handle) handle.addEventListener('click', open);
    if (closeBtn) closeBtn.addEventListener('click', close);

    // Çekmecenin dışına tıklayınca kapat (masaüstü)
    window.addEventListener('pointerdown', (e) => {
      if (!drawer.classList.contains('open')) return;
      const t = e.target;
      if (!(t instanceof Element)) return;
      if (t.closest('#skillsDrawer') || t.closest('#skillsHandle')) return;
      close();
    });

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && drawer.classList.contains('open')) close();
    });

    SX.skills = { open, close, toggle };
  }

  /* ══════════════ TERMİNAL ══════════════ */
  function initTerminal() {
    const card = $('#terminalCard');
    const body = $('#terminalBody');
    const input = $('#termInput');
    const closeBtn = $('#termClose');
    if (!card || !body || !input) return;

    const tcfg = CFG.terminal || {};
    const host = tcfg.host || (CFG.discordUsername || 'sorxty');
    const promptText = `${host}@root:~$`;
    const username = CFG.discordUsername || 'sorxty';

    const promptSign = card.querySelector('.prompt-sign');
    if (promptSign) promptSign.textContent = promptText;
    const titleEl = card.querySelector('.terminal-title');
    if (titleEl) titleEl.textContent = `${host}@system:~ (bash)`;

    const history = [];
    let hIdx = 0;

    function print(text, cls) {
      const div = document.createElement('div');
      div.className = `term-line${cls ? ` ${cls}` : ''}`;
      div.textContent = text;
      body.appendChild(div);
      body.scrollTop = body.scrollHeight;
    }
    const out = (...lines) => lines.map((t) => [t, 'output']);
    const ok = (t) => [[t, 'ok']];
    const err = (t) => [[t, 'error']];
    const dim = (t) => [[t, 'dim']];

    function socialsLines() {
      const lines = [];
      SX.social.defs.forEach((def) => {
        const url = SX.social.resolve(def.key);
        lines.push(`  - ${def.label.padEnd(9)} ${url || (def.key === 'discord' ? `kullanıcı adı: ${username}` : 'henüz eklenmedi')}`);
      });
      return lines;
    }

    function skillLines() {
      return (CFG.skills || []).map((s) => {
        const lv = Math.max(0, Math.min(100, Number(s.level) || 0));
        const n = Math.round(lv / 10);
        return `  > ${String(s.name || 'Yetenek').padEnd(22)} [${'='.repeat(n)}${'.'.repeat(10 - n)}] ${lv}%`;
      });
    }

    function projectLines() {
      if (!Array.isArray(CFG.projects) || !CFG.projects.length) return ['  (proje eklenmemiş)'];
      return CFG.projects.map((p, i) => `  [${i + 1}] ${p.title || 'Proje'}${p.lang ? ` · ${p.lang}` : ''} — ${p.url ? p.url : 'bağlantı yakında'}`);
    }

    const commands = {
      help() {
        return out(
          'Komutlar:',
          '  help              bu listeyi göster',
          '  whoami            kim olduğumu söyle',
          '  about             kısa biyografi',
          '  socials           bağlantılar',
          '  skills            yetenek seviyeleri',
          '  projects          projeleri listele',
          '  open <hedef>      projeler | yetenekler | github | youtube | instagram | discord',
          '  theme <ad>        void | matrix | crimson | violet | ember',
          '  bg <ad>           network | stars | mist',
          '  music <komut>     play | pause | next | prev',
          '  ls / cat <dosya>  sanal dosya sistemi',
          '  banner            ASCII başlık',
          '  clear             ekranı temizle',
          '  date, echo, exit  klasikler'
        );
      },
      whoami() {
        return out(
          `${CFG.name || 'Sorxty'} (@${username})`,
          `Rol: ${(CFG.bio || []).join(' · ') || 'geliştirici'}`,
          `Discord: ${username}`
        );
      },
      about() {
        const lines = Array.isArray(tcfg.about) && tcfg.about.length ? tcfg.about : [CFG.name || 'Sorxty', ...(CFG.bio || [])];
        return out(...lines);
      },
      socials() {
        return out('Bağlantılar:', ...socialsLines());
      },
      skills() {
        return out('Yetenekler:', ...skillLines());
      },
      projects() {
        return out('Projeler:', ...projectLines(), '', "İpucu: 'open projects' çekmeceyi açar.");
      },
      open(args) {
        const target = (args[0] || '').toLowerCase();
        if (!target) return err("Kullanım: open <projeler|yetenekler|github|youtube|instagram|discord>");
        if (['projects', 'projeler', 'proje'].includes(target)) {
          if (SX.projects) SX.projects.open();
          return ok('[OK] Projeler çekmecesi açıldı.');
        }
        if (['skills', 'yetenekler', 'yetenek'].includes(target)) {
          if (SX.skills) SX.skills.open();
          return ok('[OK] Yetenekler çekmecesi açıldı.');
        }
        const def = SX.social.defs.find((d) => d.key === target);
        if (!def) return err(`open: bilinmeyen hedef '${target}'.`);
        const url = SX.social.resolve(def.key);
        if (url) {
          SX.openExternal(url);
          return ok(`[OK] ${def.label} açılıyor...`);
        }
        if (def.key === 'discord') {
          SX.copy(username);
          return ok(`[OK] Discord kullanıcı adı kopyalandı: ${username}`);
        }
        return err(`${def.label} bağlantısı henüz eklenmedi. config.js → links.${def.key}`);
      },
      theme(args) {
        const names = ['void', 'matrix', 'crimson', 'violet', 'ember'];
        const mode = (args[0] || '').toLowerCase();
        if (!mode) {
          return out(
            `Geçerli tema: ${SX.state.theme}`,
            `Kullanım: theme <${names.join(' | ')}>`
          );
        }
        if (!names.includes(mode)) return err(`Bilinmeyen tema: '${mode}'. Geçerli: ${names.join(', ')}`);
        SX.applyTheme(mode, { silent: true });
        return ok(mode === 'void' ? '[OK] Varsayılan "void" temasına dönüldü.' : `[OK] Tema "${mode}" olarak ayarlandı.`);
      },
      bg(args) {
        const names = ['network', 'stars', 'mist'];
        let mode = (args[0] || '').toLowerCase();
        if (mode === 'dna') mode = 'network';
        if (!mode) return out(`Geçerli arka plan: ${SX.state.bgPreset}`, `Kullanım: bg <${names.join(' | ')}>`);
        if (!names.includes(mode)) return err(`Bilinmeyen arka plan: '${mode}'. Geçerli: ${names.join(', ')}`);
        SX.setBgPreset(mode, { silent: true });
        return ok(`[OK] Arka plan "${mode}" olarak ayarlandı.`);
      },
      music(args) {
        const sub = (args[0] || '').toLowerCase();
        const a = SX.audio;
        if (!a) return err('Müzik çalar kullanılamıyor.');
        if (!sub || sub === 'status') {
          const t = (a.tracks && a.tracks[a.currentIndex()]) || null;
          return out(`Durum: ${a.isPlaying() ? 'çalıyor ♪' : 'duraklatıldı'}`, t ? `Parça: ${t.title} — ${t.artist || CFG.name || ''}` : 'Parça yok');
        }
        if (sub === 'play') { a.play(); return ok('[OK] Müzik başlatılıyor...'); }
        if (sub === 'pause' || sub === 'stop') { a.pause(); return ok('[OK] Müzik duraklatıldı.'); }
        if (sub === 'toggle') { a.toggle(); return ok('[OK] Müzik durumu değiştirildi.'); }
        if (sub === 'next') { a.next(); return ok('[OK] Sonraki parça.'); }
        if (sub === 'prev') { a.prev(); return ok('[OK] Önceki parça.'); }
        return err("Kullanım: music <play|pause|next|prev|status>");
      },
      ls() {
        return out('about.txt    skills.json    socials.lnk    projects.md    banner.txt');
      },
      dir() {
        return commands.ls();
      },
      cat(args) {
        const file = (args[0] || '').toLowerCase();
        if (!file) return err('Kullanım: cat <dosya>  (örn: cat about.txt)');
        if (file === 'about.txt') return out(...(Array.isArray(tcfg.about) ? tcfg.about : [CFG.name || 'Sorxty', ...(CFG.bio || [])]));
        if (file === 'skills.json') {
          return out(JSON.stringify((CFG.skills || []).map((s) => ({ name: s.name, level: Number(s.level) || 0 })), null, 2));
        }
        if (file === 'socials.lnk') return out('Bağlantılar:', ...socialsLines());
        if (file === 'projects.md') {
          const lines = ['# Projeler', ''];
          (CFG.projects || []).forEach((p, i) => {
            lines.push(`${i + 1}. **${p.title || 'Proje'}**${p.lang ? ` (${p.lang})` : ''} — ${p.desc || ''}`);
            if (p.url) lines.push(`   ${p.url}`);
          });
          return out(...lines);
        }
        if (file === 'banner.txt') return commands.banner();
        return err(`cat: ${file}: böyle bir dosya bulunamadı.`);
      },
      banner() {
        return out(
          '  ███████╗ ██████╗ ██████╗ ██╗  ██╗████████╗██╗   ██╗',
          '  ██╔════╝██╔═══██╗██╔══██╗╚██╗██╔╝╚══██╔══╝╚██╗ ██╔╝',
          '  ███████╗██║   ██║██████╔╝ ╚███╔╝    ██║    ╚████╔╝ ',
          '  ╚════██║██║   ██║██╔══██╗ ██╔██╗    ██║     ╚██╔╝  ',
          '  ███████║╚██████╔╝██║  ██║██╔╝ ██╗   ██║      ██║   ',
          '  ╚══════╝ ╚═════╝ ╚═╝  ╚═╝╚═╝  ╚═╝   ╚═╝      ╚═╝   ',
          '',
          `  ${CFG.name || 'Sorxty'} — kişisel alan`
        );
      },
      date() {
        return out(new Date().toLocaleString('tr-TR', { dateStyle: 'full', timeStyle: 'medium' }));
      },
      echo(args) {
        return out(args.join(' '));
      },
      clear() {
        body.innerHTML = '';
        return [];
      },
      exit() {
        setTimeout(close, 180);
        return [];
      },
      close() {
        setTimeout(close, 80);
        return [];
      },
      sudo() {
        return err(`${host} sudoers dosyasında değil. Bu olay raporlanacak :)`);
      },
      rm() {
        return err('rm: izin reddedildi — burası korumalı bir alan.');
      }
    };

    function welcome() {
      body.innerHTML = '';
      print(`${CFG.name || 'Sorxty'} Interactive Shell v1.0.0`, 'output');
      print("Başlamak için 'help' yaz veya bir komuta tıkla.", 'dim');
    }
    welcome();

    function execute(raw) {
      const line = String(raw || '').trim();
      print(`${promptText} ${line}`, 'cmd');
      if (!line) return;
      history.push(line);
      hIdx = history.length;
      const parts = line.split(/\s+/);
      const cmd = parts[0].toLowerCase();
      const args = parts.slice(1);
      const fn = commands[cmd];
      if (!fn) {
        print(`${cmd}: komut bulunamadı. 'help' yaz.`, 'error');
        return;
      }
      try {
        const res = fn(args);
        if (Array.isArray(res)) {
          res.forEach((entry) => {
            if (Array.isArray(entry)) print(entry[0], entry[1]);
            else print(entry, 'output');
          });
        }
      } catch (e) {
        print(`hata: ${e.message}`, 'error');
      }
    }

    function open() {
      card.classList.remove('hidden');
      setTimeout(() => { try { input.focus({ preventScroll: true }); } catch (_) { input.focus(); } }, 190);
    }
    function close() {
      card.classList.add('hidden');
      input.blur();
    }
    function toggle() {
      if (card.classList.contains('hidden')) open(); else close();
    }

    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        const v = input.value;
        input.value = '';
        execute(v);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (hIdx > 0) { hIdx -= 1; input.value = history[hIdx] || ''; }
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (hIdx < history.length - 1) { hIdx += 1; input.value = history[hIdx] || ''; }
        else { hIdx = history.length; input.value = ''; }
      } else if (e.key === 'Tab') {
        e.preventDefault();
        const v = input.value.trim().toLowerCase();
        if (v && !v.includes(' ')) {
          const matches = Object.keys(commands).filter((c) => c.startsWith(v));
          if (matches.length === 1) input.value = `${matches[0]} `;
          else if (matches.length > 1) print(matches.join('   '), 'dim');
        }
      } else if (e.ctrlKey && e.key.toLowerCase() === 'l') {
        e.preventDefault();
        body.innerHTML = '';
      }
    });

    if (closeBtn) closeBtn.addEventListener('click', (e) => { e.stopPropagation(); close(); });
    body.addEventListener('click', () => { try { input.focus({ preventScroll: true }); } catch (_) { input.focus(); } });

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !card.classList.contains('hidden')) close();
    });

    SX.terminal = { open, close, toggle, execute };
  }

  function boot() {
    initProjects();
    initSkills();
    initTerminal();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
