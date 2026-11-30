# Samsun Üniversitesi TTO — Proje Destek ve Yönlendirme Paneli

Samsun Üniversitesi Teknoloji Transfer Ofisi (**Samsun-TTO**) 2026 Proje Destek Programları Rehberi ile TÜBİTAK, TÜSEB, KOSGEB, AB ve OKA resmi 2026 çağrıları esas alınarak geliştirilen; akademisyen, öğrenci, araştırmacı, girişimci, sanayici, Teknokent firması ve kamu/kurumsal başvuru sahiplerini **4 kısa adımda 70 doğrulanmış ulusal ve uluslararası destek programına** yönlendiren etkileşimli web uygulaması.

---

## Öne Çıkan Özellikler

- **70 Doğrulanmış 2026 Destek Programı:** TÜBİTAK (ARDEB 1001–1007/3005/3501, TEYDEB 1501–1833, 1812 BiGG Yatırım, 1602 Patent, BİDEB 2209–2247-C burs ve etkinlikleri, 25xx İkili İş Birliği, Bilim–Toplum 4001–4009, GCIP), TÜSEB (A1–A4-UM, B, C, D), KOSGEB 2026 aktif programları (*Girişimci, Kapasite Geliştirme, Yeşil Sanayi, KOBİ Dijital Dönüşüm, Küresel Rekabetçilik*), TEKNOFEST, Ufuk Avrupa, Eurostars, COST, MSCA, EIC, Dijital Avrupa ve OKA çağrıları.
- **12 Tekil Profil (`4 + 4 + 4` Simetrik Yapı) & 31 Mevzuat Kriteri:** Akademisyen, Tıp/Diş/Eczacılık Uzmanı, Araştırmacı (Kamu / Özel Ar-Ge / Üniversite / Vakıf Enstitüsü), Öğrenci (Ön Lisanstan Bütünleşik Doktora ve TUS/DUS/EUS’a 8 düzey), Girişimci (Fikir / Şahıs İşletmesi / Yeni Ltd.-A.Ş. / Yerleşik KOBİ + TRL & Kadın/Genç statüsü), Mezun/Yarışma Takımı, Sanayici/Özel Sektör (4 ölçek + EYDEP/Ar-Ge Merkezi + dönüşüm ekseni), Teknokent/Kuluçka Firması, Kamu Kurumu/MEB, Belediye/Bilim Merkezi, Eğitim ve Araştırma Hastanesi, STK/TSO (`115` gerçek mevzuat seçeneği).
- **4 Adımlı Ferah ve Simetrik Sihirbaz:** Profil → Profile özel uygunluk soruları → 3 kümeli akıllı proje hedefleri, `18` çalışma alanı ve `9` ortaklık yapısı → İsteğe bağlı `9` hassas bütçe aralığı, `9` süre, destek türü, takvim ve `4×3` (`12`) etkileşimli konu etiketi.
- **Odaklanmış Sonuç Ekranı & Karşılaştırma:** Gerçek bütçe aralığı puanlaması (%0–100), kategori adetli dinamik filtreleme, *"Sürekli Açık"*, *"%100 Hibe"* ve *"Uluslararası / AB"* hızlı süzgeçleri, sonuç içi canlı arama, en fazla 3 programı yan yana kıyaslama, otomatik doldurulmuş TTO e-posta/özet kopyalama ve `@media print` PDF çıktısı.
- **Sıfır Harici Framework & Otomatik `iframe` Uyumu:** Saf HTML5, CSS3 ve Vanilla JS ile geliştirilmiştir. Bir `<iframe>` içinde açıldığında dış çerçeveyi otomatik kaldırır ve `ResizeObserver` ile yükseklik bildirir.

---

## Proje Dosya Yapısı

```text
tubitak-yonlendirme-paneli/
├── index.html                 # Semantik HTML5 yapı (4 adımlı sihirbaz, sonuç sahnesi, katalog ve footer)
├── assets/
│   ├── css/
│   │   └── style.css          # Samsun-TTO kurumsal tasarım sistemi, responsive, print ve otomatik iframe modu
│   ├── js/
│   │   └── script.js          # TTO ayarları, 70 gerçek 2026 programı, karar motoru ve etkileşim mantığı
│   └── img/                   # Kurumsal görsel varlıklar (isteğe bağlı)
├── .gitignore                 # Özel kayıtların ve editör dosyalarının yayınlanmasını engeller
└── README.md                  # Kurulum, GitHub Pages ve WordPress gömme rehberi
```

---

## GitHub Pages ile Ücretsiz Yayınlama

1. Bu depoyu GitHub üzerinde **Public** bir repo olarak oluşturun ve dosyaları gönderin (`git push`).
2. GitHub depo sayfasında **Settings → Pages** menüsüne girin.
3. **Build and deployment → Source** kısmında **Deploy from a branch** seçin, dal olarak **`main`** ve klasör olarak **`/ (root)`** seçip **Save** butonuna tıklayın.
4. 1–2 dakika içinde paneliniz aşağıdaki adreste canlıya alınır:
   ```text
   https://orhankrty.github.io/tubitak-yonlendirme-paneli/
   ```

---

## WordPress (`tto.samsun.edu.tr`) Sayfasına `iframe` ile Ekleme

WordPress sayfa düzenleyicisinde (**Özel HTML** bloğu veya **Metin** sekmesi) aşağıdaki kodu yapıştırmanız yeterlidir:

```html
<iframe
  src="https://orhankrty.github.io/tubitak-yonlendirme-paneli/"
  width="100%"
  height="1680"
  style="border: 0; width: 100%; height: 1680px; min-height: 1680px; float: none; display: block;"
  allow="clipboard-write"
  loading="lazy"
  title="Samsun-TTO Proje Destek Yönlendiricisi"
></iframe>
```

> Panel `<iframe>` içinden açıldığını otomatik algılar, dış gri arka planı ve dış çerçeveyi kaldırarak sayfanızla birebir bütünleşir. `style` özniteliğindeki `height: 1680px; min-height: 1680px; float: none;` kuralları, `idari-v2` WordPress temasındaki `.single .section iframe { height: 100%; }` kuralının paneli dikey olarak daraltmasını önler.

---

## Program Verilerini Güncelleme

Bir destek programının bütçe limiti, başvuru dönemi veya iletişim bilgisi değiştiğinde yalnızca **`assets/js/script.js`** dosyasının üst kısmındaki şu iki bölümü güncellemeniz yeterlidir:

- **BÖLÜM 1 (`TTO_ILETISIM`, `TTO_BIRIMLER`, `PORTALLAR`):** Kurumsal e-posta, telefon, dahili, birim ve başvuru portalı bağlantıları.
- **BÖLÜM 2 (`TTO_CAGRILAR`):** 70 destek programının bütçe, süre, dönem, şart ve resmi çağrı bağlantıları.

---

## Tasarım ve Geliştirme

- **Geliştirici:** Hüseyin Orhan KIRTAY
- **Bölüm:** Ön-Yüz Yazılım Geliştirme · Samsun Üniversitesi
- **Kurum:** Samsun Üniversitesi Teknoloji Transfer Ofisi (Samsun-TTO)
