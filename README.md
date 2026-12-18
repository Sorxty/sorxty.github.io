# S O R X T Y — Kişisel Alan

`https://zodi4ctvn.github.io` sitesine benzer tarzda, **Sorxty** için sıfırdan yazılmış kişisel web sitesi.
Tamamen statiktir (HTML + CSS + JS) ve GitHub Pages'te yayında: **https://sorxty.github.io**

## Özellikler

- **Giriş perdesi** — Zodi4c tarzı minimal açılış: dönen ışıklı monogram rozeti, ince ızgara, renkli ışık lekeleri, fareyi takip eden parlama, harf harf açılan `SORXTY` yazısı ve parıltılı "GİRİŞ YAP" düğmesi; tıkla, düğmeye bas veya Enter'a bas, içeri gir (müzik de bu tıkla başlar).
- **Özel imleç** — Zodi4c tarzı ince X nişangâhı: siyah dış çizgi, beyaz çizgi ve merkezde `#8b9cff` nokta; link/butonlarda halka + X + noktalı büyük sürüm (CSS `cursor: url(...)`, dokunmatikte kapalı).
- **Cam efektli kimlik kartı** — profil fotoğrafı kullanılmaz; dönen ışıklı kenarlık, 3B eğim, fare parlaması, çözülen başlık (`S O R X T Y`), daktilo biyografi, durum rozeti ve ziyaretçi sayacı.
- **Discord varlığı** — [Lanyard](https://github.com/Phineas/lanyard) ile canlı durum, Spotify ilerleme çubuğu, aktivite ve tıklanınca açılan Discord kartı (fotoğrafsız).
- **Parçacık ağı** — Zodi4c tarzı monokrom takımyıldız ağı, yıldız tozu, yüzen teknoloji baloncukları (tıkla → detay penceresi), kayan yıldızlar, tıklama dalgaları ve kıvılcımlar.
- **3 arka plan**: `network`, `stars`, `mist` · **5 tema**: `void`, `matrix`, `crimson`, `violet`, `ember`.
- **Etkileşimli terminal** — `help`, `whoami`, `skills`, `projects`, `theme`, `bg`, `music`, `open`, `cat`, `banner` ve daha fazlası.
- **Projeler çekmecesi** (sol kenar) ve **Yetenekler çekmecesi** (sağ kenar).
- **Müzik çalar** — Zodi4c tarzı çalma listesi: Jilet Yarası (WUHA!), DALE (13 Killoki & Qimp), ITACHI (13 Killoki), HAYALET (Bege, 13Killoki, Swirf, Reckol), KKK DEMO (13 Killoki). Gizli YouTube oynatıcısı, `i.ytimg.com` kapakları, ilerleme çubuğu (tıkla/sürükle), ses, şarkı listesi menüsü, otomatik sonraki parça ve boşluk tuşuyla oynat/duraklat. Alttaki ekolayzer ve arka plan nabzı, parçanın BPM'iyle şarkı ritmine senkron atar.
- **Sağ tık menüsü** — Discord kopyala, müzik, paneller, terminal, arka plan/tema değiştir.
- **Dış bağlantı onayı**, Konami kodu (`↑↑↓↓←→←→BA`), sekme başlığı daktilosu, mobil uyumluluk.

## Hızlı Başlangıç

1. Klasörü bir tarayıcıda açmak için basit bir yerel sunucu çalıştır:

   ```bash
   cd sorxty
   npx serve .
   # veya: python -m http.server 8080
   ```

2. `index.html` dosyasını çift tıklayarak da açabilirsin (YouTube oynatıcısı ve Lanyard için sunucu önerilir).

## Kişiselleştirme — `assets/js/config.js`

Neredeyse tüm içerik tek dosyadan yönetilir:

| Alan | Açıklama |
| --- | --- |
| `discordId` | Lanyard canlı durumu için Discord kullanıcı ID'n. Boş bırakılırsa kart "çevrimdışı" görünür. |
| `discordUsername` | Kullanıcı adı (varsayılan `sorxty`). Kopyalama ve `@sorxty` etiketi için kullanılır. |
| `bio` | Daktilo efektiyle dönen kısa cümleler. |
| `links` | `discord`, `github`, `youtube`, `spotify`, `gunslol` adresleri. Boş bırakılanlar soluk görünür ve tıklanınca "henüz eklenmedi" der. |
| `projects` | Sol çekmecedeki projeler (`title`, `lang`, `stars`, `desc`, `url`). `url` boşsa "bağlantı yakında" yazar. |
| `skills` | Sağ çekmecedeki yetenekler (`name`, `level`, `color`, `desc`, `tags`). |
| `tech` | Arka planda yüzen teknoloji baloncukları. |
| `tracks` | Müzik çalar parçaları (`id`, isteğe bağlı `src`, `title`, `artist`, isteğe bağlı `bpm`/`beatOffset`, isteğe bağlı `cover`). |
| `musicVolume` | Başlangıç ses seviyesi (0–1). Kullanıcının son sesi `localStorage` içinde saklanır. |
| `visitorBase` | Ziyaretçi sayacının başlangıç değeri (her ziyarette +1). |
| `confirmLinks` | `false` yapılırsa dış bağlantılar onay penceresi olmadan açılır. |

> Not: Projeler, yetenek seviyeleri ve biyografi şu an **örnek** değerlerle dolu. Kendi bilgilerinle değiştirmeyi unutma.

### Lanyard'ı etkinleştirme

1. Discord hesabının ID'sini al (Discord → Ayarlar → Gelişmiş → Geliştirici Modu → profiline sağ tık → "Kimliği Kopyala").
2. [discord.gg/lanyard](https://discord.gg/lanyard) sunucusuna katıl (API yalnızca bu sunucudaki kullanıcıları izler).
3. `config.js` içinde `discordId: '123456789012345678'` satırını doldur.

## Müzik listesini değiştirme

`config.js → tracks` dizisindeki her parça bir YouTube videosuna (`id`) veya isteğe bağlı yerel bir sese (`src`) bağlanır:

```js
tracks: [
  { id: 'gB7au6C0X8E', title: 'Jilet Yarası', artist: 'WUHA!', bpm: 144 },
  { title: 'Kendi parçam', artist: 'Ben', src: 'assets/audio/parcam.mp3' }
],
```

- `id`: YouTube adresindeki `watch?v=` sonrası kimlik. Kapak otomatik olarak `https://i.ytimg.com/vi/<id>/hqdefault.jpg` adresinden gelir.
- `src`: İsteğe bağlı yerel dosya. Varsa önce o denenir; çalmazsa aynı parçanın YouTube kimliğine düşülür.
- `bpm`: Parçanın temposu. Alttaki ekolayzer ve arka plan nabzı bu ritme göre atar (yazılmazsa 142 kabul edilir). `beatOffset` ile ilk vuruşun saniye cinsinden kayması ayarlanabilir.
- `cover`: İsteğe bağlı özel kapak adresi (`id` varsa gerekmez).
- Gömülmeye izin vermeyen videolar otomatik atlanır. Tüm parçalar oynatılamazsa çalar sessiz kalır ve uyarı gösterir.

## GitHub Pages ile yayınlama

Site bu depoda zaten yayında: **https://sorxty.github.io** (`main` dalına `git push` yeterli).

Sıfırdan başka bir hesapta yayınlamak istersen:

1. GitHub'da `sorxty.github.io` adında bir depo oluştur (public).
2. Bu klasördeki dosyaları depoya yükle:

   ```bash
   git init
   git add .
   git commit -m "ilk commit"
   git branch -M main
   git remote add origin https://github.com/sorxty/sorxty.github.io.git
   git push -u origin main
   ```

3. Depo → **Settings → Pages** → Source: `Deploy from a branch` → Branch: `main` / `/ (root)` → Save.
4. Birkaç dakika içinde `https://sorxty.github.io` yayında olur.

## Dosya Yapısı

```
sorxty/
├─ index.html
├─ 404.html
├─ site.webmanifest
├─ .nojekyll
├─ README.md
└─ assets/
   ├─ css/   style.css · ui.css · overlays.css · responsive.css
   ├─ js/    config.js · core.js · background.js · audio.js · presence.js · interface.js · panels.js
   └─ img/   avatar.svg (S logosu) · favicon.svg · og.png (paylaşım görseli)
```

## Lisans / Atıf

Bu proje sıfırdan özgün kod ve tasarımla hazırlanmıştır; herhangi bir üçüncü taraf şablonundan kopyalanmamıştır. Müzik çalar YouTube'un resmî IFrame API'sini kullanır; şarkıların hakları ilgili sanatçı ve yapımcılara aittir. İstediğin gibi değiştirip kullanabilirsin.
