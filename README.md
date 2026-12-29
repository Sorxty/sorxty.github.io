<div align="center">

# S O R X T Y — Personal Portfolio Website

Live Site: **[https://sorxty.github.io](https://sorxty.github.io)**

[🇹🇷 Türkçe](#-türkçe) · [🇬🇧 English](#-english)

<img src="assets/divider.svg" width="100%" alt="" />

</div>

---

## 🇹🇷 Türkçe

### Hakkında
`sorxty.github.io`, herhangi bir framework kullanılmadan saf **HTML, CSS ve JavaScript** ile geliştirilmiş kişisel portföy ve dijital kimlik sayfasıdır.

### Özellikler
- **Canlı Discord Durumu (Lanyard API & WebSocket)**: Anlık durum, Spotify dinleme ilerleme çubuğu, dinamik ortam rengi ve etkileşimli 3D Discord profil kartı.
- **Takımyıldız Ağı & Teknoloji Baloncukları**: Tıklanabilir teknoloji düğümleri, haleli parlak yıldızlar, yıldız tozu, şok dalgası ve kıvılcım efektleri, arka plan ön ayarları (`Takımyıldız Ağı`, `Yıldız Tozu`, `Koyu Sis`).
- **Etkileşimli Terminal**: `help`, `whoami`, `about`, `socials`, `skills`, `projects`, `theme`, `bg`, `music`, `open`, `cat`, `banner` gibi komutlara sahip yerleşik bash arayüzü.
- **Özel İmleç & Ritim Senkron Ekolayzer**: İnce X nişangâhı; alttaki ekolayzer ve arka plan nabzı, parçanın BPM'i ve gerçek oynatma zamanıyla şarkı ritmine senkron atar.
- **Müzik Çalar**: Gizli YouTube oynatıcısı (`i.ytimg.com` kapakları), hoparlör simgesine tıklayınca sesi kapat/aç, özel yuvarlak topuzlu ses kaydırıcısı, ilerleme çubuğu, şarkı listesi menüsü ve otomatik sonraki parça. `config.js → discordId` boşsa durum rozeti sabit "çevrimiçi" görünür.
- **Projeler & Yetenekler Çekmeceleri**: Sol kenarda proje panelleri, sağ kenarda seviye çubuklarıyla yetenek listesi.
- **5 Tema**: `void`, `matrix`, `crimson`, `violet`, `ember` · sağ tık menüsü, dış bağlantı onayı, Konami kodu ve mobil uyumluluk.

### Proje Yapısı
```text
.
├── index.html
├── 404.html
├── README.md
├── site.webmanifest
├── .nojekyll
└── assets/
    ├── css/
    │   ├── style.css       # Tema, giriş perdesi, imleç ve kart stilleri
    │   ├── ui.css          # Müzik çalar ve kart arayüzü
    │   ├── overlays.css    # Discord kartı, pencereler, sağ tık menüsü
    │   └── responsive.css  # Duyarlı tasarım ve hareket azaltma
    ├── img/                # avatar.gif · avatar.png · favicon.svg · og.png
    ├── js/
    │   ├── config.js       # Tüm içerik: bio, bağlantılar, parçalar, projeler, yetenekler
    │   ├── core.js         # Tema, giriş perdesi, ziyaretçi sayacı, yardımcılar
    │   ├── background.js   # Takımyıldız ağı, toz, kıvılcımlar ve ritim ekolayzeri
    │   ├── audio.js        # YouTube oynatıcı, çalma listesi ve ritim motoru
    │   ├── presence.js     # Lanyard, Spotify ilerlemesi, Discord kartı
    │   ├── interface.js    # Sosyal çubuk, sağ tık menüsü, onay penceresi
    │   └── panels.js       # Terminal, projeler ve yetenekler çekmeceleri
    └── icons/, divider.svg # README görselleri
```

### Yerelde Çalıştırma
`index.html` dosyasını doğrudan tarayıcıda açabilir veya herhangi bir statik sunucu (`npx serve .` / `python -m http.server`) ile çalıştırabilirsin.

### Kişiselleştirme
Neredeyse tüm içerik `assets/js/config.js` dosyasından yönetilir: biyografi, bağlantılar, çalma listesi (`bpm` / `beatOffset` dahil), projeler, yetenekler, teknoloji baloncukları, avatar ve ziyaretçi sayacı.

### Lisans
Bu proje kişisel kullanım içindir. **Sorxty**'ye atıf ve `https://github.com/Sorxty` bağlantısı korunduğu sürece incelenebilir; ticari kullanım için izin gerekir.

---

## 🇬🇧 English

### About
`sorxty.github.io` is a personal portfolio and digital presence hub built with pure **HTML, CSS, and JavaScript** — zero frameworks.

### Features
- **Live Discord Presence (Lanyard API & WebSocket)**: Real-time status, Spotify playback progress bar, dynamic ambient lighting, and interactive 3D Discord profile card.
- **Constellation Network & Tech Bubbles**: Clickable technology nodes, glowing halos, stardust, shockwave and spark ripples, with switchable background presets (`Constellation Network`, `Stardust`, `Dark Mist`).
- **Interactive Terminal**: Built-in bash-style shell supporting `help`, `whoami`, `about`, `socials`, `skills`, `projects`, `theme`, `bg`, `music`, `open`, `cat`, `banner`, and more.
- **Custom Cursor & Beat-Synced Equalizer**: Thin X crosshair; the bottom equalizer and background pulse follow each track's BPM and real playback time.
- **Music Player**: Hidden YouTube player (`i.ytimg.com` covers), click the speaker icon to mute/unmute, custom round-knob volume slider, progress bar, playlist menu, and automatic next track. With an empty `config.js → discordId` the status badge stays "online".
- **Projects & Skills Drawers**: Project panels on the left edge, skill bars on the right edge.
- **5 Themes**: `void`, `matrix`, `crimson`, `violet`, `ember` · right-click menu, external link confirmation, Konami code, and mobile responsiveness.

### Project Structure
```text
.
├── index.html
├── 404.html
├── README.md
├── site.webmanifest
├── .nojekyll
└── assets/
    ├── css/                # style.css · ui.css · overlays.css · responsive.css
    ├── img/                # avatar.gif · avatar.png · favicon.svg · og.png
    ├── js/                 # config.js · core.js · background.js · audio.js
    │                       # presence.js · interface.js · panels.js
    └── icons/, divider.svg # README images
```

### Running Locally
Open `index.html` directly in your browser, or serve the directory with any static server (e.g. `npx serve .` or `python -m http.server`).

### Customization
Almost all content lives in `assets/js/config.js`: bio, links, playlist (including `bpm` / `beatOffset`), projects, skills, tech bubbles, avatar, and visitor counter.

### License
This project is for personal use. You may inspect it as long as attribution to **Sorxty** and a link to `https://github.com/Sorxty` are kept; commercial use requires permission.
