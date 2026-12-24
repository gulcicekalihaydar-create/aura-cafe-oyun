# Aura Cafe

Link: https://gulcicekalihaydar-create.github.io/aura-cafe-oyun/ (Depo: https://github.com/gulcicekalihaydar-create/aura-cafe-oyun)
Hazırlayan: Ali Haydar Gülçiçek

## Fikir
Aura Cafe, tarayıcıda çalışan ve 5 dakikalık bir vardiya döngüsüne sahip 2B etkileşimli bir kahve dükkânı simülasyon oyunudur. Kısa, rahatlatıcı ama dikkat gerektiren tarayıcı oyunlarını sevenler (ve *İyi Kahve, Güzel Kahve* tarzı bar hazırlama akışından hoşlanan oyuncular) için hazırlandı. Sıfır harici kütüphane ve ses dosyası kullanmadan kodla sentezlenen 76 BPM lo-fi müziği, 17 ses efekti ve adım adım barista mekaniklerinin (fincan seçimi, öğütme, tampleme, espresso çekimi, posa boşaltma, süt köpürtme) yanında her Latte siparişinde serbest çizim yapılan etkileşimli bir Latte Art mini oyunu sunmasıyla öne çıkar.

## İmza etkileşimi
Oyunun imza etkileşimleri **Latte Art çizim mini oyunu**, **müşteri sabır çubuğu–bahşiş ilişkisi** ve **portafiltre temizlenmeden yeni bir işlem yapılamamasıdır**.

- **Latte Art çizim mini oyunu:**
  - **4 desen ve tekrar etmeyen seçim:** Kalp, Lale, Rosetta ve Kuğu desenleri arasından bir önceki turdan farklı bir rehber seçilir.
  - **3 katmanlı Canvas 2D çizim alanı (`320×320`):** Görünüm katmanı (`latte-canvas`), yalnızca oyuncunun süt çizgisini tutan katman (`strokeCanvas`) ve kesişen rehber şeritlerinin üst üste binip leke oluşturmasını önleyen ayrı rehber katmanı (`guideCanvas`) birlikte çalışır.
  - **Canlı izleme ve doğruluk puanlaması:** En az 24 nokta çizildiğinde rehber izleme (`coverage`) ve çizim doğruluğu (`accuracy`) anlık hesaplanır; **Altın** (+₺25: iz ≥ %85, doğ ≥ %86), **Başarılı** (+₺15: iz ≥ %68, doğ ≥ %65) veya **İdare Eder** (+₺8: iz ≥ %50, doğ ≥ %45) bonusu verilir.
  - **Fincan üstü önizleme ve galeri:** 25 adımlı geri alma (`Geri Al`) ve temizleme bulunur. Çizilen desen servis edilen fincanın üzerinde perspektifle görünür, ödeme ekranında önizlenir ve yalnızca müşteriye teslim edilen çizimler `localStorage`'a (`auraCafe_latteArtGallery`, en fazla 12 kayıt) kaydedilip vardiya sonundaki galeride (o vardiyada teslim edilenlerle) listelenir.
- **Müşteri sabır çubuğu–bahşiş ilişkisi:** Her müşteri 65 saniyelik sabır süresiyle gelir; üst çubuk renkle durum gösterir (yeşil/turuncu/kırmızı). Doğru sipariş teslim edildiğinde kalan sabır oranı **%60'ın üstündeyse** +₺25 yüksek sabır bahşişi, **%25–%60 arasındaysa** +₺10 standart bahşiş, **%25 ve altındaysa** ₺0 bahşiş alınır. Yanlış içecekte taban fiyatın %40'ı kesilir, sabır sıfırlanırsa müşteri ayrılır.
- **Portafiltre temizleme zorunluluğu:** Kahve çekildikten sonra portafiltre `kullanilmis` durumuna geçer; çekmece açılıp posa boşaltılmadan yeni fincan seçme, öğütme, tampleme, espresso çekme, süt doldurma/ısıtma, Latte Art, fincan dökme ve servis gibi diğer işlemler `"Önce posayı çekmeceye boşalt!"` uyarısıyla kilitlenir.


## Görsel dil
- **Tarz ve neden bu tarz:** Sıcak kahve tonlarında, koyu dış çizgili ve mürekkepli çizgi roman / illüstrasyon tarzı. Kalın `#2B2118` konturlar, sert kutu gölgeleri, kâğıt dokulu tarif notu ve yüksek kontrastlı durum renkleri hem butik kafe atmosferini kuruyor hem de oyuncunun tıklayacağı veya sürükleyeceği alanları ilk bakışta ayrıştırıyor.
- **Renkler ve yazı tipleri:**
  - Dış zemin: `#1C140E`
  - Krem (`--cream`, kart ve HUD zemini): `#FAF3E8`
  - Bej (`--beige`, ikincil detay): `#B89B82`
  - Sepya (`--sepia`, ana butonlar ve başlık vurgusu): `#6E523B`
  - Mürekkep (`--ink`, kontur ve ana metin): `#2B2118`
  - Kehribar (`--amber`, sipariş etiketi): `#E0822E`
  - Yeşil (`--ok`, yüksek sabır ve başarı): `#3F6B35`
  - Turuncu (`--warn`, orta sabır ve uyarı): `#D9822B`
  - Kırmızı (`--bad`, düşük sabır, dökme ve hata): `#B83B2A`
  - Yazı tipi: `"Trebuchet MS", "Segoe UI", system-ui, sans-serif` (dış font yüklemesi yok; performans için yerleşik sistem yazı tipleri kullanıldı).
- **Görsellerimi nasıl ürettim:**
  - Araç: **Google Flow** (arka planlar, barista karakteri, üç müşteri tipi ve tüm ekipman/fincan durumları için `img/` altındaki 32 WebP görsel); ardından geliştirme aşamasında **Python** ve **Pillow** ile arka plan temizleme, düzenleme ve PNG → WebP sıkıştırması yapıldı.
  - Stil cümlem: `"2000s indie webcomic and Flash animation style, hand-drawn rough black ink outlines, flat cel-shading without gradients, limited sepia brown color palette (#B89B82, #8C6D53, #2B2118) with stark cream-white skin highlights (#FAF3E8), isolated on a solid pure white background"`
  - Örnek bir prompt (`img/temp-istasyonu-acik.webp` — açık posa çekmecesi): `"Using the attached closed tamp station and knockbox drawer image as the exact reference, keep the exact same object design, top flat deck, left recessed circular portafilter slot, right smaller oval tamper recess, warm matte beige-taupe brushed metal body, dark espresso-brown (#2B2118) hand-drawn comic ink outlines, subtle cel-shading, light cream edge highlights, and 3/4 isometric camera angle. Show the bottom horizontal knockbox drawer pulled straight outward to the front-right along the box's exact perspective axis, about two-thirds open. Keep the same horizontal dark metallic bar handle centered on the pulled-out drawer front face. Inside the open metallic drawer bin, show a horizontal dark rubber-coated knock bar running across the middle and a light layer of dark brown spent espresso coffee grounds and a few crumbled coffee pucks resting at the bottom. Do not add any portafilter, tamper, countertop, hands, text, labels, or watermarks. Isolate the entire object on a pure flat solid white (#FFFFFF) background with no cast floor shadow and generous white margin on the bottom-right so the open drawer is not clipped. Match the exact 2D inked comic illustration style of the reference image."`
  
## Teknolojiler ve kütüphaneler
Çalışma zamanında **harici JavaScript kütüphanesi, font veya ses dosyası kullanılmadı**; tüm işlevler tarayıcının yerleşik teknolojileriyle yazıldı:

- **HTML5 (`index.html`):** İki sahneli (`scene-customer`, `scene-bar`) oyun yapısı, HUD, pencereler, `aria-label` / `role` erişilebilirlik nitelikleri, ek ağ isteği üretmeyen `data:image/svg+xml` favicon ve ilk açılan arka plan için `preload` (`fetchpriority="high"`).
- **CSS3 (`style.css`):** CSS değişkenleri (`:root`), 16:9 sabit oranlı esnek sahne (`aspect-ratio: 16 / 9`, `clamp()`), keyframe animasyonları (öğütme, buhar, akış, tampleme, dökme, portafiltre hareketleri) ve erişilebilirlik için `@media (prefers-reduced-motion: reduce)` kuralı.
- **Vanilla JavaScript (`script.js`):** 300 saniyelik vardiya ve 65 saniyelik müşteri sabır döngüsü, durum yönetimi (`state`), fiyat/bahşiş/arıza hesaplamaları ve dinamik efekt katmanı (`fx-layer`).
- **Web Audio API (`CafeAudio`):** Bağımsız ses seviyesi ve kapatma düğmelerine sahip 76 BPM'de 8 ölçülük lo-fi kafe müziği (*Fmaj7–Em7–Dm7–Cmaj7–Am7–Dm7–Fmaj7–G7*, plak çıtırtısı dahil) ve 17 prosedürel ses efekti.
- **Canvas 2D API:** Latte Art çizim alanı, 4 parametrik Bézier/doğru deseni, gerçek zamanlı izleme ve doğruluk puanlaması, 25 adımlı geri alma (`getImageData` / `putImageData`).
- **Pointer Events API:** Fare ve dokunmatik ekranlarda tek kodla sürükle-bırak (`makeDraggable`) ve Latte Art çizimi.
- **`localStorage`:** Teslim edilen Latte Art çizimlerini tarayıcıda saklar (`auraCafe_latteArtGallery`, en fazla 12 kayıt).
- **Python ve Pillow *(yalnızca geliştirme sırasında)*:** Google Flow'dan çıkan PNG görsellerin arka planlarını temizlemek, düzenlemek ve dosya boyutunu düşürmek için WebP'ye dönüştürmekte kullanıldı; oyunun çalışması için gerekmez.

## Yapay zekâ ile nasıl çalıştım
- **Kullandığım araçlar:** Google Flow (2B oyun görselleri), Gemini (HTML/CSS/JS geliştirme, Web Audio ses sentezi, hata ayıklama ve optimizasyon).
- **En çok işe yarayan üç prompt:**
  1. **Temel oyun mimarisi ve ses motoru:** 5 dakikalık vardiya süresi, müşteri sabır–bahşiş sistemi, Latte Art çizim alanı ve harici dosya olmadan Web Audio API ile lo-fi kafe müziği/efekt sesleri üreten yapının HTML/CSS/JS olarak kurulması.
  2. **Görsel tutarlılık ve referanslı varlık üretimi (Google Flow):** Sabit 2000'ler indie çizgi roman stili ve sınırlı sepya palet (`#B89B82`, `#8C6D53`, `#2B2118`, `#FAF3E8`) kullanılarak, kapalı tamp istasyonu gibi mevcut görsellerin referans verilmesiyle açık posa çekmecesi, barista, müşteriler ve arıza durumlarının tek sanat dilinde üretilmesi.
  3. **Sadeleştirme, animasyon ve denge düzeltmeleri:** Kahve dolum çubuğu, öğütücü çekim sayacı, gereksiz büyüyüp küçülme efektleri ve nakit/kart butonlarının kaldırılması; müzik/efekt ses kontrollerinin ayrılması, kesişen çizgileri lekelemeyen 3 katmanlı ve kademeli bonuslu Latte Art puanlaması, zorunlu sıra olmayan %20 rastgele arıza dengesi ve fincan dökme onay penceresinin eklenmesi.
- **Ajanın yanlış yaptığı ve benim düzelttiğim bir şey:** İlk sürümlerdeki görsel/animasyon uyumsuzluklarını ve çakışmalarını doğrudan test ederek düzelttim: örneğin Cimbali görselinde takılı gelen sol portafiltreyi Python/görsel düzenlemeyle kaldırarak animasyonlu portafiltre geçişini doğru oturttum; akış animasyonlarındaki uzama/çekilme ile genişleme (`transform`) çakışmasını `clip-path` ile çözdüm; kesişen Latte Art rehber çizgilerinin üst üste binip koyu leke bırakmasını ayrı `guideCanvas` katmanıyla, `3px` kenarlık yüzünden çizimin imleçten kaymasını ise `clientLeft`/`clientTop` düzeltmesiyle giderdim.
- **İlk hâlden son hâle yaptığım en önemli tasarım değişikliği ve nedeni:** Başlangıçtaki sade ekran ve yaklaşık 56 MB boyutundaki ağır PNG görseller yerine; tüm görseller WebP'ye dönüştürülüp `preload` ve `decoding="async"` ile optimize edildi (Lighthouse puanları: Masaüstü **99**, Mobil **92**; diğer üç kategori **100**). Oynanış tarafında ise adım adım görsel animasyonlar (çekirdek dökme, tampleme, posa çekmecesi açılıp boşaltma), makine arızaları/tamiri ve canlı puanlamalı Latte Art çizimi eklenerek oyun etkileşimli ve tekrar oynanabilir hâle getirildi.
- **Yapay zekânın önerdiği ama kabul etmediğim bir şey ve nedeni:** Arka arkaya 4 kez aynı makine bozulduğunda yapay zekâ, *"her 2 müşteriden 1'i kesin dönüşümlü bozulsun"* kuralını önerdi. Bu kural oyuncunun arızayı önceden tahmin edip ezberlemesine yol açacağı için kabul etmedim; bunun yerine 2. müşteriden sonra zorunlu sıra olmayan **%20 rastgele arıza ihtimali ve %70 diğer makine / %30 aynı makine ağırlıklı** sistemi (`BREAKDOWN_CHANCE = 0.2`) tercih ettim.

## Zorluklar ve öğrendiklerim
- **Dosya boyutu ve performans:** PNG görsellerle projenin ~56 MB'a ulaşması GitHub'ın 50 MB uyarısına ve yavaş açılışa yol açtı; görselleri WebP'ye çevirmek ve `preload` kullanmak yüklenme hızını ve Lighthouse puanlarını ciddi şekilde iyileştirdi.
- **Sprite konumlandırma ve animasyon zamanlaması:** Farklı fincan tiplerinin Cimbali altındaki hizalarını yüzde tabanlı oturtmak, aynı öğe üzerindeki `transform` çakışmalarını `clip-path` ile çözmek ve `animToken` kullanarak iptal edilen animasyonların yeni tura sızmasını önlemek en öğretici kısımlardı.
- **Sürüm yönetimi ve erişilebilirlik:** VS Code terminalinden Git (`add`, `commit`, `push`) ile çalışmayı, göreli dosya yolları kullanmayı, `aria-*` etiketlerini ve `prefers-reduced-motion` desteğini öğrendim.
- **Arkadaş testi geri bildirimi:** Oyun teslim öncesi bir arkadaşım tarafından denendi; genel olarak beğenildi ve oynanışta ya da akışta herhangi bir sorun görülmedi.

## Kaynaklar ve lisanslar
- **Yazı tipleri:** Sistem yazı tipleri (`"Trebuchet MS", "Segoe UI", system-ui, sans-serif`) — harici font kullanılmadı, ayrı lisans gerekmez.
- **İkonlar:** Standart Unicode emojileri (`⏱`, `☕`, `🎵`, `🔊`, `🔇`, `📋`) ve kod içi SVG favicon — harici ikon kütüphanesi kullanılmadı.
- **3B modeller:** Kullanılmadı.
- **Sesler ve müzik:** Tamamı `CafeAudio` içinde Web Audio API ile tarayıcıda gerçek zamanlı sentezlendi — harici ses dosyası ve lisansı gerekmez.
- **Görseller:** Proje için Google Flow ile üretilen 2B illüstrasyonlar (`img/`). *(Not: Oyundaki espresso makinesinden tür/kısaltma olarak `Cimbali` diye bahsedilmiş olup gerçek marka logosu kullanılmamıştır; barista karakteri stilize çizimdir.)*
- **Geliştirme araçları:** Python ve Pillow *(açık kaynak; yalnızca geliştirme aşamasında PNG→WebP dönüşümü için).*