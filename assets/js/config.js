/*
 *  SORXTY — Site yapılandırması
 *  Bu dosyadaki değerleri değiştirerek siteni dakikalar içinde kişiselleştirebilirsin.
 *  Detaylı açıklamalar için README.md dosyasına göz at.
 */
window.SORXTY_CONFIG = {
  /* ── Kimlik ─────────────────────────────────────────────── */
  name: 'Sorxty',
  brand: 'S O R X T Y',          // Kart üzerindeki büyük başlık
  entryName: 'SORXTY',            // Giriş perdesindeki yazı
  avatar: 'assets/img/avatar.gif', // Profil fotoğrafı (giriş perdesi, kart ve Discord penceresi)
  discordUsername: 'sorxty',      // Discord kullanıcı adı (kopyalama için)
  discordId: '',                  // Lanyard canlı durum için Discord kullanıcı ID'n (opsiyonel)
  // Örnek: discordId: '123456789012345678'

  /* ── Kısa Biyografi (daktilo efektiyle döner) ───────────── */
  bio: [
    'discord bot & otomasyon',
    'fivem scriptleri',
    'C / C++ • Lua • Python',
    'arayüz & animasyon'
  ],

  /* ── Ziyaretçi sayacı ───────────────────────────────────── */
  visitorBase: 2120,              // Sayaç bu sayıdan başlar, her ziyarette +1 (≈2,1K)

  /* ── Bağlantılar ────────────────────────────────────────── */
  // Boş bıraktığın ikonlar soluk görünür ve tıklanınca "henüz eklenmedi" mesajı verir.
  links: {
    discord: '',                  // Örn: 'https://discord.com/users/123...' (boşsa kullanıcı adı kopyalanır)
    github: 'https://github.com/Sorxty',
    youtube: 'https://www.youtube.com/@sorxty',
    instagram: 'https://www.instagram.com/sorxty.gg/',
    gunslol: 'https://guns.lol/sorxty'
  },

  /* ── Dış bağlantı onayı ─────────────────────────────────── */
  confirmLinks: true,             // Site dışına çıkarken küçük onay penceresi göster

  /* ── Müzik çalar (YouTube + isteğe bağlı yerel ses dosyası) ──
     id  : YouTube video kimliği (kapak otomatik olarak ondan gelir)
     src : isteğe bağlı yerel dosya (örn. 'assets/audio/sarki.mp3');
           varsa önce o denenir, çalmazsa YouTube'a düşülür.
     bpm : şarkının temposu — alttaki ekolayzer ve arka plan nabzı bu ritme göre atar.
     beatOffset : isteğe bağlı, ilk vuruşun saniye cinsinden kayması (varsayılan 0). */
  tracks: [
    { id: 'gB7au6C0X8E', title: 'Jilet Yarası', artist: 'WUHA!', bpm: 144 },
    { id: 'LNqFsYgm8kM', title: 'DALE', artist: '13 Killoki & Qimp', bpm: 142 },
    { id: '4YoGpDZiyTc', title: 'ITACHI', artist: '13 Killoki', bpm: 140 },
    { id: 'xreAYlpx5aA', title: 'HAYALET', artist: 'Bege, 13Killoki, Swirf, Reckol', bpm: 144 },
    { id: 'j0lXarQl9Og', title: 'KKK DEMO', artist: '13 Killoki', bpm: 142 }
  ],
  musicVolume: 0.35,

  /* ── Sol çekmece: Projeler ──────────────────────────────── */
  projects: [
    {
      title: 'sorxty.github.io',
      lang: 'JavaScript',
      stars: 0,
      desc: 'Lanyard entegrasyonu, etkileşimli terminal ve parçacık ağına sahip kişisel web sitesi.',
      url: 'https://github.com/Sorxty/sorxty.github.io'
    },
    {
      title: 'discord-bot',
      lang: 'Node.js',
      stars: 0,
      desc: 'Sunucu yönetimi, eğlence komutları ve otomasyon için geliştirilen özel Discord botu.',
      url: ''
    },
    {
      title: 'fivem-scripts',
      lang: 'Lua',
      stars: 0,
      desc: 'QBCore / Qbox uyumlu, performans odaklı özel FiveM script koleksiyonu.',
      url: ''
    }
  ],

  /* ── Sağ çekmece: Yetenekler ────────────────────────────── */
  skills: [
    {
      name: 'JavaScript',
      level: 72,
      color: '#f7df1e',
      desc: 'İnteraktif arayüzler, canvas animasyonları ve modern web uygulamaları.',
      tags: ['Frontend', 'Canvas API', 'ES6+']
    },
    {
      name: 'Node.js / Discord.js',
      level: 76,
      color: '#5fa04e',
      desc: 'Discord botları, REST servisleri ve gerçek zamanlı otomasyon.',
      tags: ['Bot', 'WebSocket', 'API']
    },
    {
      name: 'Lua / FiveM',
      level: 88,
      color: '#8b9cff',
      desc: 'FiveM istemci–sunucu mantığı, oyun modları ve QBCore/Qbox scriptleri.',
      tags: ['FiveM', 'QBCore', 'Qbox']
    },
    {
      name: 'Python',
      level: 58,
      color: '#38bdf8',
      desc: 'Otomasyon araçları, veri işleme ve backend scriptleri.',
      tags: ['Otomasyon', 'Scripting', 'Backend']
    },
    {
      name: 'C / C++',
      level: 96,
      color: '#00599c',
      desc: 'Düşük seviyeli programlama, bellek yönetimi ve performans odaklı araçlar.',
      tags: ['C', 'C++', 'Bellek', 'Performans']
    },
    {
      name: 'HTML / CSS',
      level: 80,
      color: '#fb7185',
      desc: 'Cam efektli arayüzler, duyarlı tasarım ve akıcı mikro animasyonlar.',
      tags: ['Glassmorphism', 'Responsive', 'UI']
    },
    {
      name: 'MySQL',
      level: 78,
      color: '#22d3ee',
      desc: 'İlişkisel veritabanı tasarımı ve sorgu optimizasyonu.',
      tags: ['Database', 'SQL']
    }
  ],

  /* ── Arka plandaki yüzen teknoloji baloncukları ─────────── */
  tech: [
    { name: 'JavaScript', color: '#f7df1e', desc: 'Web arayüzleri ve canvas animasyonları için ana dil.', tags: ['Frontend', 'Canvas', 'ES6+'] },
    { name: 'Lua', color: '#8b9cff', desc: 'FiveM scriptleri ve oyun mantığı geliştirme.', tags: ['FiveM', 'Game Dev'] },
    { name: 'Python', color: '#38bdf8', desc: 'Otomasyon, botlar ve backend scriptleri.', tags: ['Otomasyon', 'Backend'] },
    { name: 'C', color: '#a8b9cc', desc: 'Sistem programlama, bellek yönetimi ve düşük seviyeli araçlar.', tags: ['Sistem', 'Bellek'] },
    { name: 'C++', color: '#00599c', desc: 'Performans odaklı uygulamalar, nesne yönelimli programlama ve algoritmalar.', tags: ['OOP', 'Performans', 'STL'] },
    { name: 'Node.js', color: '#5fa04e', desc: 'Discord bot motorları ve gerçek zamanlı servisler.', tags: ['Runtime', 'Bot', 'API'] },
    { name: 'Discord.js', color: '#5865f2', desc: 'Slash komutlar, etkinlikler ve topluluk otomasyonu.', tags: ['Discord API', 'Bot Dev'] },
    { name: 'FiveM', color: '#f59e0b', desc: 'Özel GTA V roleplay sunucu sistemleri.', tags: ['Roleplay', 'Modding'] },
    { name: 'QBCore', color: '#10b981', desc: 'Modüler FiveM roleplay altyapısı üzerinde geliştirme.', tags: ['Framework', 'Lua'] },
    { name: 'Qbox', color: '#6366f1', desc: 'Yüksek performanslı, ox-lib tabanlı FiveM mimarisi.', tags: ['ox-lib', 'Performans'] },
    { name: 'MySQL', color: '#00758f', desc: 'Veri kalıcılığı ve ilişkisel veritabanı yönetimi.', tags: ['SQL', 'Database'] },
    { name: 'HTML5', color: '#e34f26', desc: 'Semantik ve erişilebilir web yapısı.', tags: ['Markup', 'SEO'] },
    { name: 'CSS3', color: '#61b0ff', desc: 'Glassmorphism, 3D efektler ve animasyonlar.', tags: ['Styles', 'Animations'] },
    { name: 'GitHub', color: '#e6edf3', desc: 'Sürüm kontrolü ve GitHub Pages yayını.', tags: ['Git', 'Deploy'] },
    { name: 'VS Code', color: '#3aa0ff', desc: 'Ana geliştirme ortamı ve entegre terminal.', tags: ['IDE', 'Workflow'] }
  ],

  /* ── Terminal bilgileri ─────────────────────────────────── */
  terminal: {
    host: 'sorxty',
    about: [
      'Sorxty — geliştirici & tasarımcı',
      'Discord: sorxty',
      'İlgi alanları: Discord botları, FiveM, web arayüzleri'
    ]
  }
};
