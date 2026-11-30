/* ==========================================================================
   Samsun Üniversitesi Teknoloji Transfer Ofisi (Samsun-TTO)
   Proje Destek ve Yönlendirme Paneli — 2026 Veri Seti (70 Program) & Karar Motoru (versiyon_1.1)
   Tasarım ve Geliştirme: Hüseyin Orhan KIRTAY · Ön-Yüz Yazılım Geliştirme
   ========================================================================== */

(function () {
  "use strict";

  /* ==========================================================================
     BÖLÜM 0: OTOMATİK IFRAME GÖMME MODU & YÜKSEKLİK BİLDİRİMİ
     ========================================================================== */
  let iframeYukseklikBildir = function () {};

  (function iframeModunuAyarla() {
    let iframeIcinde = false;
    try { iframeIcinde = window.self !== window.top; } catch (err) { iframeIcinde = true; }
    if (!iframeIcinde) { return; }

    if (document.documentElement && document.documentElement.classList) {
      document.documentElement.classList.add("tto-iframe-modu");
    }

    iframeYukseklikBildir = function () {
      try {
        if (window.parent && typeof window.parent.postMessage === "function" && document.body) {
          window.parent.postMessage({ tip: "tto-panel-yukseklik", yukseklik: document.body.scrollHeight }, "*");
        }
      } catch (err) { /* Farklı alan adı altında güvenli sessiz geçiş */ }
    };

    iframeYukseklikBildir();
    if (typeof window.addEventListener === "function") {
      window.addEventListener("load", iframeYukseklikBildir);
      window.addEventListener("resize", iframeYukseklikBildir);
    }
    if (typeof window.ResizeObserver === "function" && document.body) {
      new window.ResizeObserver(iframeYukseklikBildir).observe(document.body);
    }
  })();

  /* ==========================================================================
     BÖLÜM 1: SAMSUN-TTO KURUMSAL İLETİŞİM, PORTAL VE SÖZLÜK AYARLARI
     ========================================================================== */
  const TTO_ILETISIM = {
    kurumAdi: "Samsun Üniversitesi Teknoloji Transfer Ofisi (Samsun-TTO)",
    eposta: "tto@samsun.edu.tr",
    telefonGosterim: "+90 (362) 313 0055 (Dahili: 2601 / 2602 / 2603)",
    telefonHref: "+903623130055",
    bulusBildirimFormu: "https://vpys.samsun.edu.tr/Form/formList/296/1"
  };

  const TTO_BIRIMLER = {
    arge: { ad: "Samsun-TTO Ar-Ge (Proje Destek) Birimi", url: "https://tto.samsun.edu.tr/arge/" },
    usi: { ad: "Samsun-TTO Üniversite–Sanayi İşbirliği (ÜSİ) Birimi", url: "https://tto.samsun.edu.tr/universite-sanayi-isbirligi/" },
    girisim: { ad: "Samsun-TTO Şirketleşme ve Girişimcilik Birimi", url: "https://tto.samsun.edu.tr/sirketlesme-ve-girisimcilik/" },
    fsmh: { ad: "Samsun-TTO Modül 4: FSMH (Patent ve Fikri Mülkiyet) Birimi", url: "https://tto.samsun.edu.tr/fsmh/" }
  };

  const PORTALLAR = {
    tybs: "https://tybs.tubitak.gov.tr/",
    eteydeb: "https://eteydeb.tubitak.gov.tr/",
    ardeb: "https://ardeb-pbs.tubitak.gov.tr/",
    tbys: "https://tbys.tuseb.gov.tr/",
    ebideb: "https://ebideb.tubitak.gov.tr/",
    bilto: "https://bilimtoplum-pbs.tubitak.gov.tr/",
    kosgeb: "https://edevlet.kosgeb.gov.tr/",
    eu: "https://ec.europa.eu/info/funding-tenders/opportunities/portal/screen/home",
    uidb: "https://uidb-pbs.tubitak.gov.tr/"
  };

  const KATEGORI_ADLARI = {
    A: "A. Öğrenci Projeleri & Burslar",
    B: "B. Akademik Araştırma & Kariyer",
    C: "C. Sanayi, Patent & Girişimcilik",
    D: "D. Sağlık Alanına Özel (TÜSEB)",
    E: "E. Bilim ve Toplum Destekleri",
    F: "F. Etkinlik ve Eğitim (BİDEB)",
    G: "G. Uluslararası, AB & Bölgesel"
  };

  const ETIKET_DESTEK_TURU = {
    hibe_100: "%100 Hibe",
    kismi_hibe: "Kısmi Hibe (%60–%90)",
    geri_odemeli: "Faizsiz Geri Ödemeli / Hibe Dönüşümlü",
    kredi: "Kredi / Yatırım Desteği",
    burs_ayni: "Burs / Ayni Destek"
  };

  const BUTCE_ARALIKLARI = {
    0: { min: 0, max: 0, etiket: "Fark etmez" },
    25000: { min: 0, max: 25000, etiket: "25.000 TL’ye kadar" },
    150000: { min: 25000, max: 150000, etiket: "25.000 – 150.000 TL" },
    500000: { min: 150000, max: 500000, etiket: "150.000 – 500.000 TL" },
    1500000: { min: 500000, max: 1500000, etiket: "500.000 – 1.500.000 TL" },
    3500000: { min: 1500000, max: 3500000, etiket: "1.500.000 – 3.500.000 TL" },
    10000000: { min: 3500000, max: 10000000, etiket: "3.500.000 – 10.000.000 TL" },
    30000000: { min: 10000000, max: 30000000, etiket: "10.000.000 – 30.000.000 TL" },
    75000000: { min: 30000000, max: 75000000, etiket: "30.000.000 – 75.000.000 TL" },
    150000000: { min: 75000000, max: 150000000, etiket: "75.000.000 TL ve üzeri / Çok Milyon €" }
  };

  /* ==========================================================================
     BÖLÜM 2: RESMİ 2026 PROJE ÇAĞRI VERİ SETİ (70 DOĞRULANMIŞ PROGRAM)
     Varsayılanlar başlangıçta otomatik tamamlanır:
       surekliAcik: false · maxButceTL: 0 · alanlar: ["tumu"] · ttoBirimi: "arge"
       destekTuru: "hibe_100" · donemler: ["q1","q2","q3","q4"] · portal -> PORTALLAR
     ========================================================================== */
  const TTO_CAGRILAR = [
    /* ---------------- A. ÖĞRENCİ PROJELERİ & BURSLAR (8) ---------------- */
    {
      id: "tubitak-2209a", kategori: "A", kurum: "TÜBİTAK BİDEB", kod: "2209-A",
      ad: "Üniversite Öğrencileri Araştırma Projeleri Destekleme Programı",
      ozet: "Ön lisans ve lisans öğrencilerine akademik danışman eşliğinde araştırma ve proje yönetimi deneyimi kazandırır.",
      kimler: ["ogrenci"], ogrenciDuzeyi: ["onlisans", "lisans"], danismanGerekli: true,
      amaclar: ["bilimsel_arastirma", "yeni_urun", "yapay_zeka", "dijital_donusum", "yesil_donusum", "saglik_urun"],
      isbirligi: ["universite_ici", "bireysel"],
      maxButceTL: 12000, butceMetin: "12.000 TL (%100 Hibe)",
      maxSureAy: 12, sureMetin: "12 Ay", donemler: ["q4"], basvuruDonemi: "Yılda 1 Kez (Ekim – Kasım)",
      portal: "tybs",
      ozelNot: "Ön lisans veya lisans öğrencileri akademik danışman eşliğinde başvurabilir.",
      anahtarKelimeler: ["öğrenci", "ön lisans", "lisans", "bitirme", "araştırma", "2209", "2209-a"],
      resmiLink: "https://tubitak.gov.tr/tr/burslar/lisans-onlisans/destek-programlari/2209-universite-ogrencileri-arastirma-projeleri-destekleme-programi"
    },
    {
      id: "tubitak-2209b", kategori: "A", kurum: "TÜBİTAK BİDEB", kod: "2209-B",
      ad: "Üniversite Öğrencileri Sanayiye Yönelik Araştırma Projeleri Desteği",
      ozet: "Ön lisans ve lisans öğrencilerine sanayi ortağı ile birlikte uygulamalı araştırma ve proje yönetimi deneyimi kazandırır.",
      kimler: ["ogrenci"], ogrenciDuzeyi: ["onlisans", "lisans"], danismanGerekli: true,
      sanayiOrtakGerekli: true,
      alanlar: ["muhendislik", "yazilim_bilisim", "yapay_zeka_veri", "tarim_gida", "cevre_iklim", "havacilik_savunma", "tip_saglik", "turizm_hizmet"],
      amaclar: ["yeni_urun", "surec_iyilestirme", "yapay_zeka", "dijital_donusum", "yesil_donusum", "bilimsel_arastirma"],
      isbirligi: ["universite_sanayi", "universite_ici"],
      maxButceTL: 16000, butceMetin: "16.000 TL (%100 Hibe)",
      maxSureAy: 12, sureMetin: "12 Ay", donemler: ["q4"], basvuruDonemi: "Yılda 1 Kez (Ekim – Kasım)",
      portal: "tybs", ttoBirimi: "usi",
      ozelNot: "Sanayi / sektör ortağı ve sanayi danışmanı zorunludur.",
      anahtarKelimeler: ["sanayi", "öğrenci", "ön lisans", "lisans", "üretim", "fabrika", "2209-b"],
      resmiLink: "https://tubitak.gov.tr/tr/burslar/lisans-onlisans/destek-programlari/2209-b-universite-ogrencileri-sanayiye-yonelik-arastirma-projeleri-destegi-programi"
    },
    {
      id: "tubitak-2247c", kategori: "A", kurum: "TÜBİTAK BİDEB", kod: "2247-C (STAR)",
      ad: "Stajyer Araştırmacı Burs Programı (STAR)",
      ozet: "Örgün lisans (en az 2. sınıf) öğrencilerinin TÜBİTAK destekli yürüyen araştırma projelerinde stajyer araştırmacı olarak görev alarak Ar-Ge deneyimi kazanmasını sağlar.",
      kimler: ["ogrenci"], ogrenciDuzeyi: ["lisans"],
      amaclar: ["stajyer_arastirmaci", "bilimsel_arastirma", "yeni_urun", "yapay_zeka", "saglik_urun"],
      isbirligi: ["universite_ici", "bireysel"],
      maxButceTL: 72000, butceMetin: "6.000 TL/ay burs desteği (2026 güncel lisans tavanı)", destekTuru: "burs_ayni",
      maxSureAy: 12, sureMetin: "6 – 12 Ay", donemler: ["q2", "q4"], basvuruDonemi: "Dönemlik çağrılar (TTO Süreli Çağrılar’da ilan edilir)",
      portal: "ebideb",
      ozelNot: "Örgün lisans en az 2. sınıf öğrencileri (DGS ile lisansa geçenler dâhil) yürüyen TÜBİTAK projelerine stajyer araştırmacı olarak başvurabilir.",
      anahtarKelimeler: ["2247-c", "star", "stajyer", "burs", "öğrenci", "araştırmacı", "lisans"],
      resmiLink: "https://tubitak.gov.tr/tr/burslar/lisans-onlisans/burs-programlari/2247-c-stajyer-arastirmaci-burs-programi-star"
    },
    {
      id: "teknofest", kategori: "A", kurum: "TEKNOFEST", kod: "TEKNOFEST",
      ad: "TEKNOFEST Teknoloji Yarışmaları",
      ozet: "Öğrenci, mezun ve girişimci takımların havacılık, uzay, yapay zekâ, sağlık, tarım ve sürdürülebilirlik kategorilerinde prototip geliştirmesini destekler.",
      kimler: ["ogrenci", "mezun_takim", "girisimci"],
      ogrenciDuzeyi: ["onlisans", "lisans", "yukseklisans", "doktora", "tipta_uzmanlik", "dis_uzmanlik"],
      amaclar: ["yarisma_katilim", "yeni_urun", "yapay_zeka", "dijital_donusum", "yesil_donusum", "saglik_urun"],
      isbirligi: ["bireysel", "universite_ici", "universite_sanayi"],
      butceMetin: "Kategori bazlı malzeme desteği ve derece ödülleri", destekTuru: "burs_ayni",
      maxSureAy: 12, sureMetin: "Yarışma takvimi boyunca", donemler: ["q1"], basvuruDonemi: "Yılda 1 Kez (Ocak – Şubat)",
      ttoBirimi: "girisim",
      ozelNot: "Öğrenciler, mezunlar ve profesyonel takımlar yarışma kategorilerine göre başvurabilir.",
      anahtarKelimeler: ["yarışma", "teknofest", "havacılık", "uzay", "iha", "roket", "takım", "yapay zeka"],
      resmiLink: "https://www.teknofest.org/tr/"
    },
    {
      id: "tubitak-2210", kategori: "A", kurum: "TÜBİTAK BİDEB", kod: "2210 (A/C/D/E)",
      ad: "Yurt İçi Yüksek Lisans Burs Programları",
      ozet: "Türkiye’deki üniversitelerde tezli yüksek lisans öğrenimi gören başarılı öğrencilere aylık net eğitim ve araştırma bursu sağlar.",
      kimler: ["ogrenci"], ogrenciDuzeyi: ["yukseklisans"],
      amaclar: ["lisansustu_burs", "bilimsel_arastirma", "doktora_tezi"],
      isbirligi: ["bireysel", "universite_ici"],
      maxButceTL: 456000, butceMetin: "2210-A/E: 16.500 TL/ay | 2210-C/D: 19.000 TL/ay (Kısmi: 4.750–6.000 TL/ay)", destekTuru: "burs_ayni",
      maxSureAy: 24, sureMetin: "En fazla 24 Ay", donemler: ["q2", "q4"], basvuruDonemi: "Yılda 2 Dönem (İlkbahar ve Ekim)",
      portal: "ebideb",
      ozelNot: "2210-A Genel, 2210-C Öncelikli Alanlar, 2210-D Sanayiye Yönelik ve 2210-E Doğrudan YL alt modüllerini kapsar.",
      anahtarKelimeler: ["2210", "yüksek lisans", "burs", "tez", "lisansüstü", "bideb"],
      resmiLink: "https://tubitak.gov.tr/tr/burslar/lisansustu/egitim-burs-programlari/2210-yurt-ici-yuksek-lisans-burs-programlari"
    },
    {
      id: "tubitak-2211", kategori: "A", kurum: "TÜBİTAK BİDEB", kod: "2211 (A/C/E)",
      ad: "Yurt İçi Doktora Burs Programları",
      ozet: "Türkiye’de doktora eğitimine devam eden veya yeni başlayan araştırmacılara aylık doktora bursu ve isteğe bağlı sigorta desteği sunar.",
      kimler: ["ogrenci"], ogrenciDuzeyi: ["doktora"],
      amaclar: ["lisansustu_burs", "doktora_tezi", "bilimsel_arastirma"],
      isbirligi: ["bireysel", "universite_ici"],
      maxButceTL: 1813440, butceMetin: "32.500 TL/ay (Sigortalı: 37.780 TL/ay | Çalışan: 8.500 TL/ay)", destekTuru: "burs_ayni",
      maxSureAy: 48, sureMetin: "En fazla 48 Ay", donemler: ["q2", "q4"], basvuruDonemi: "Yılda 2 Dönem (İlkbahar ve Sonbahar)",
      portal: "ebideb",
      ozelNot: "2211-A Genel, 2211-C Öncelikli Alanlar ve 2211-E Doğrudan Doktora modüllerinden oluşur.",
      anahtarKelimeler: ["2211", "doktora", "burs", "doktora tezi", "lisansüstü", "bideb"],
      resmiLink: "https://tubitak.gov.tr/tr/burslar/lisansustu/egitim-burs-programlari/2211-yurt-ici-doktora-burs-programlari"
    },
    {
      id: "tubitak-2214a", kategori: "A", kurum: "TÜBİTAK BİDEB", kod: "2214-A",
      ad: "Yurt Dışı Doktora Sırası Araştırma Burs Programı",
      ozet: "Doktora öğrencilerinin tez çalışmalarının bir bölümünü yurt dışındaki seçkin üniversite veya araştırma merkezlerinde yürütmesini destekler.",
      kimler: ["ogrenci"], ogrenciDuzeyi: ["doktora"], yabanciDilGerekli: true,
      amaclar: ["lisansustu_burs", "doktora_tezi", "uluslararasi_konsorsiyum"],
      isbirligi: ["uluslararasi_ikili", "bireysel"],
      butceMetin: "Aylık yurt dışı yaşam bursu + gidiş-dönüş yol desteği", destekTuru: "burs_ayni",
      maxSureAy: 12, sureMetin: "3 – 12 Ay", donemler: ["q2", "q4"], basvuruDonemi: "Yılda 2 Dönem",
      portal: "ebideb",
      ozelNot: "Yurt dışındaki ev sahibi kurumdan kabul mektubu ve güncel dil yeterlilik şartı aranır.",
      anahtarKelimeler: ["2214-a", "2214", "yurt dışı", "doktora", "burs", "araştırma ziyareti"],
      resmiLink: "https://tubitak.gov.tr/tr/burslar/lisansustu/arastirma-burs-programlari/2214-yurt-disi-doktora-sirasi-arastirma-burs-programi"
    },
    {
      id: "tubitak-2244", kategori: "A", kurum: "TÜBİTAK BİDEB", kod: "2244",
      ad: "Sanayi Doktora Programı",
      ozet: "Üniversite–sanayi iş birliğiyle sanayinin ihtiyaç duyduğu doktora dereceli Ar-Ge insan kaynağının yetiştirilmesini ve istihdamını destekler.",
      kimler: ["ogrenci", "akademisyen", "arastirmaci", "sanayici"], ogrenciDuzeyi: ["doktora"],
      doktoraGerekli: true, ozelArgeUygun: true,
      alanlar: ["muhendislik", "yazilim_bilisim", "yapay_zeka_veri", "fen_bilimleri", "tip_saglik", "tarim_gida", "cevre_iklim", "havacilik_savunma"],
      amaclar: ["lisansustu_burs", "doktora_tezi", "yeni_urun", "surec_iyilestirme"],
      isbirligi: ["universite_sanayi"],
      maxButceTL: 1813440, butceMetin: "Doktora bursu (32.500–37.780 TL/ay) + 3 yıl sanayi istihdam desteği", destekTuru: "burs_ayni",
      maxSureAy: 48, sureMetin: "48 Ay eğitim + 36 Ay istihdam", donemler: ["q4"], basvuruDonemi: "Yıllık çağrı dönemi (Kasım – Aralık)",
      portal: "tybs", ttoBirimi: "usi",
      ozelNot: "Üniversite ile Ar-Ge/Tasarım Merkezi veya Teknokent firmasının ortak başvurusu gerekir.",
      anahtarKelimeler: ["2244", "sanayi doktora", "doktora", "istihdam", "üniversite sanayi", "burs"],
      resmiLink: "https://tubitak.gov.tr/tr/burslar/lisansustu/egitim-burs-programlari/2244-sanayi-doktora-programi"
    },
    /* ---------------- B. AKADEMİK ARAŞTIRMA & KARİYER (14) ---------------- */
    {
      id: "tubitak-1001", kategori: "B", kurum: "TÜBİTAK ARDEB", kod: "1001",
      ad: "Bilimsel ve Teknolojik Araştırma Projelerini Destekleme Programı",
      ozet: "Yeni bilgiler üretilmesi, bilimsel yorumlar yapılması veya teknolojik problemlerin çözülmesine yönelik kapsamlı bilimsel projeleri destekler.",
      kimler: ["akademisyen", "tip_uzmani", "arastirmaci"], doktoraGerekli: true, sadeceKamuArastirma: true,
      amaclar: ["bilimsel_arastirma", "yeni_urun", "yapay_zeka", "dijital_donusum", "yesil_donusum", "saglik_urun"],
      isbirligi: ["bireysel", "universite_ici", "universite_sanayi"],
      maxButceTL: 3000000, butceMetin: "3.000.000 TL (Burs dahil; PTİ ve Kurum Hissesi hariç)",
      maxSureAy: 36, sureMetin: "36 Ay", donemler: ["q1", "q3"], basvuruDonemi: "Yılda 2 Kez (Şubat – Mart ve Ağustos – Eylül)",
      portal: "ardeb",
      ozelNot: "Proje yürütücüsünün doktora veya eşdeğer dereceye sahip ve üniversite/kamu kurumunda kadrolu olması gerekir.",
      anahtarKelimeler: ["1001", "bilimsel", "araştırma", "akademik", "laboratuvar", "deney", "yapay zeka", "kutup"],
      resmiLink: "https://tubitak.gov.tr/tr/destekler/akademik/ulusal-destek-programlari/1001-bilimsel-ve-teknolojik-arastirma-projelerini-destekleme-programi"
    },
    {
      id: "tubitak-1002a", kategori: "B", kurum: "TÜBİTAK ARDEB", kod: "1002-A",
      ad: "Hızlı Destek Modülü",
      ozet: "Üniversite, araştırma hastanesi ve kamu enstitülerindeki kısa süreli, küçük bütçeli acil araştırma ihtiyaçları ile doktora tezi projelerini destekler.",
      kimler: ["akademisyen", "tip_uzmani", "arastirmaci", "ogrenci"], ogrenciDuzeyi: ["doktora"],
      doktoraGerekli: true, sadeceKamuArastirma: true,
      amaclar: ["doktora_tezi", "bilimsel_arastirma", "fizibilite_danismanlik", "saglik_urun"],
      isbirligi: ["bireysel", "universite_ici"],
      maxButceTL: 150000, butceMetin: "150.000 TL (PTİ ödemesi yok)",
      maxSureAy: 12, sureMetin: "12 Ay", surekliAcik: true, basvuruDonemi: "Sürekli Açık",
      portal: "ardeb",
      ozelNot: "Doktora tezi veya kısa süreli pilot araştırmalar için hızlı değerlendirme sağlar; doktora öğrencisi danışman onayıyla başvurur.",
      anahtarKelimeler: ["1002", "1002-a", "hızlı", "kısa süreli", "pilot", "doktora tezi", "ön çalışma"],
      resmiLink: "https://tubitak.gov.tr/tr/destekler/akademik/ulusal-destek-programlari/1002-hizli-destek-modulu"
    },
    {
      id: "tubitak-1002b", kategori: "B", kurum: "TÜBİTAK ARDEB", kod: "1002-B",
      ad: "Acil Destek Modülü",
      ozet: "Beklenmedik doğa veya insan kaynaklı olayların (deprem, sel, salgın, klimatik, teknolojik) hemen ardından acil saha verisi teminini destekler.",
      kimler: ["akademisyen", "tip_uzmani", "arastirmaci"], doktoraGerekli: true, sadeceKamuArastirma: true,
      amaclar: ["acil_veri", "bilimsel_arastirma"],
      isbirligi: ["bireysel", "universite_ici", "kamu_belediye_paydas"],
      maxButceTL: 100000, butceMetin: "100.000 TL (PTİ ödemesi yok)",
      maxSureAy: 6, sureMetin: "6 Ay", surekliAcik: true, basvuruDonemi: "Sürekli Açık",
      portal: "ardeb",
      ozelNot: "Afet veya beklenmedik olay sonrası acil saha verisi toplama projelerine yöneliktir.",
      anahtarKelimeler: ["acil", "afet", "deprem", "sel", "iklim", "saha verisi", "olay sonrası", "1002-b"],
      resmiLink: "https://tubitak.gov.tr/tr/destekler/akademik/ulusal-destek-programlari/1002-b-acil-destek-modulu"
    },
    {
      id: "tubitak-1003", kategori: "B", kurum: "TÜBİTAK ARDEB", kod: "1003",
      ad: "Öncelikli Alanlar Ar-Ge Projeleri Destekleme Programı",
      ozet: "Ulusal Bilim Teknoloji ve Yenilik Stratejisi kapsamındaki öncelikli alanlarda sonuç odaklı, izlenebilir hedefli yurt içi Ar-Ge projelerini destekler.",
      kimler: ["akademisyen", "tip_uzmani", "arastirmaci", "kamu_kurumu", "hastane", "sanayici"],
      doktoraGerekli: true, ozelArgeUygun: true,
      alanlar: ["muhendislik", "yazilim_bilisim", "yapay_zeka_veri", "fen_bilimleri", "tip_saglik", "tarim_gida", "cevre_iklim", "havacilik_savunma", "sosyal_bilimler"],
      amaclar: ["bilimsel_arastirma", "yeni_urun", "yapay_zeka", "yesil_donusum", "saglik_urun"],
      isbirligi: ["universite_ici", "universite_sanayi", "kamu_belediye_paydas", "bireysel"],
      maxButceTL: 3750000, butceMetin: "Küçük: 750.000 TL | Orta: 1.500.000 TL | Büyük: 3.750.000 TL",
      maxSureAy: 36, sureMetin: "Küçük 24 Ay | Orta-Büyük 36 Ay", basvuruDonemi: "Açılan öncelikli alan çağrılarına göre",
      portal: "ardeb",
      ozelNot: "Yürütücünün doktora derecesine sahip ve yürütücü kurumun kadrolu/tam zamanlı personeli olması gerekir.",
      anahtarKelimeler: ["1003", "öncelikli alan", "stratejik", "ulusal", "arge"],
      resmiLink: "https://tubitak.gov.tr/tr/destekler/akademik/ulusal-destek-programlari/1003-oncelikli-alanlar-ar-ge-projeleri-destekleme-programi"
    },
    {
      id: "tubitak-1004", kategori: "B", kurum: "TÜBİTAK ARDEB", kod: "1004",
      ad: "Mükemmeliyet Merkezi Destek Programı (Yüksek Teknoloji Platformları)",
      ozet: "Üniversite araştırma altyapıları, kamu Ar-Ge birimleri ve özel sektör Ar-Ge merkezlerinin bir araya gelerek yüksek teknoloji platformları kurmasını destekler.",
      kimler: ["akademisyen", "tip_uzmani", "arastirmaci", "sanayici", "kamu_kurumu", "hastane"],
      doktoraGerekli: true, ozelArgeUygun: true,
      alanlar: ["muhendislik", "yazilim_bilisim", "yapay_zeka_veri", "fen_bilimleri", "tip_saglik", "tarim_gida", "cevre_iklim", "havacilik_savunma"],
      amaclar: ["bilimsel_arastirma", "yeni_urun", "yapay_zeka", "yesil_donusum", "saglik_urun"],
      isbirligi: ["universite_sanayi", "kamu_belediye_paydas", "universite_ici"],
      maxButceTL: 150000000, butceMetin: "Platform bazlı 150.000.000 TL’ye kadar (%100 / Çağrı bazlı)",
      maxSureAy: 48, sureMetin: "En fazla 48 Ay", basvuruDonemi: "Ulusal öncelikli teknoloji platform çağrı dönemlerinde",
      portal: "ardeb",
      ozelNot: "En az iki Ar-Ge/Tasarım Merkezi ve en az iki araştırma altyapısı/kamu Ar-Ge biriminden oluşan platform yapısı gerekir.",
      anahtarKelimeler: ["1004", "mükemmeliyet merkezi", "platform", "yüksek teknoloji", "konsorsiyum", "altyapı"],
      resmiLink: "https://tubitak.gov.tr/tr/destekler/akademik/ulusal-destek-programlari/1004-mukemmeliyet-merkezi-destek-programi"
    },
    {
      id: "tubitak-1005", kategori: "B", kurum: "TÜBİTAK ARDEB", kod: "1005",
      ad: "Ulusal Yeni Fikirler ve Ürünler Araştırma Destek Programı",
      ozet: "Teknolojik dışa bağımlılığı azaltacak ve rekabet gücünü artıracak yeni ürün, süreç, yöntem veya model geliştirme projelerini destekler.",
      kimler: ["akademisyen", "tip_uzmani", "arastirmaci", "kamu_kurumu", "hastane"], sadeceKamuArastirma: true,
      alanlar: ["muhendislik", "yazilim_bilisim", "yapay_zeka_veri", "tip_saglik", "dis_hekimligi", "tarim_gida", "cevre_iklim", "havacilik_savunma", "turizm_hizmet"],
      amaclar: ["yeni_urun", "surec_iyilestirme", "dijital_donusum", "yapay_zeka", "yesil_donusum", "saglik_urun"],
      isbirligi: ["bireysel", "universite_ici", "universite_sanayi"],
      maxButceTL: 1200000, butceMetin: "1.200.000 TL (Burs dahil; PTİ ve Kurum Hissesi hariç)",
      maxSureAy: 18, sureMetin: "18 Ay", surekliAcik: true, basvuruDonemi: "Sürekli Açık",
      portal: "ardeb",
      ozelNot: "En az 4 yıllık lisans mezunu ve kadrolu/tam zamanlı personel başvurabilir (doktora şartı aranmaz).",
      anahtarKelimeler: ["1005", "yeni ürün", "prototip", "yerli", "dışa bağımlılık", "model", "yazılım"],
      resmiLink: "https://tubitak.gov.tr/tr/destekler/akademik/ulusal-destek-programlari/1005-ulusal-yeni-fikirler-ve-urunler-arastirma-destek-programi"
    },
    {
      id: "tubitak-1007", kategori: "B", kurum: "TÜBİTAK KAMAG", kod: "1007",
      ad: "Kamu Kurumları Araştırma ve Geliştirme Projelerini Destekleme Programı",
      ozet: "Kamu kurumlarının (Müşteri Kurum) Ar-Ge ile çözülebilecek ihtiyaçlarının üniversite, kamu Ar-Ge birimleri ve özel sektör iş birliğiyle geliştirilmesini destekler.",
      kimler: ["akademisyen", "tip_uzmani", "arastirmaci", "sanayici", "kamu_kurumu", "belediye_bilim", "hastane"],
      ozelArgeUygun: true, ustLimitsiz: true,
      alanlar: ["muhendislik", "yazilim_bilisim", "yapay_zeka_veri", "tip_saglik", "tarim_gida", "cevre_iklim", "havacilik_savunma", "sosyal_bilimler"],
      amaclar: ["yeni_urun", "yapay_zeka", "dijital_donusum", "yesil_donusum", "bilimsel_arastirma"],
      isbirligi: ["kamu_belediye_paydas", "universite_sanayi", "universite_ici"],
      butceMetin: "Çağrı bazlı yüksek bütçe (Kamu & Üniversite %100 Hibe)",
      maxSureAy: 48, sureMetin: "Çağrı metnine göre (24 – 48 Ay)", basvuruDonemi: "KAMAG çağrı ilanlarına göre",
      portal: "ardeb",
      ozelNot: "Bir kamu kurumunun Müşteri Kurum olarak tanımladığı çağrılara üniversite ve özel sektör birlikte yürütücü olarak başvurur.",
      anahtarKelimeler: ["1007", "kamag", "kamu", "müşteri kurum", "savunma", "yapay zeka", "kamu arge"],
      resmiLink: "https://tubitak.gov.tr/tr/destekler/akademik/ulusal-destek-programlari/1007-kamu-kurumlari-arastirma-ve-gelistirme-projelerini-destekleme-programi"
    },
    {
      id: "tubitak-1071", kategori: "B", kurum: "TÜBİTAK UİDB", kod: "1071",
      ad: "Uluslararası Araştırma Fonlarından Yararlanma ve Uluslararası Ar-Ge İşbirlikleri",
      ozet: "Uluslararası destek fonlarına katılım kapasitesini artıran ikili ve çok taraflı uluslararası Ar-Ge iş birliği projelerini destekler.",
      kimler: ["akademisyen", "tip_uzmani", "arastirmaci", "sanayici", "kamu_kurumu"], doktoraGerekli: true,
      ozelArgeUygun: true,
      amaclar: ["uluslararasi_konsorsiyum", "bilimsel_arastirma", "yeni_urun", "yesil_donusum", "yapay_zeka"],
      isbirligi: ["uluslararasi_ikili", "uluslararasi_konsorsiyum", "universite_sanayi"],
      butceMetin: "Çağrı bazlı belirlenir (%100 Akademi / Kamu Hibe)",
      maxSureAy: 36, sureMetin: "Çağrı bazlı (Genellikle 24 – 36 Ay)", basvuruDonemi: "Karşı ülke/kurum çağrı takvimine göre",
      portal: "uidb",
      ozelNot: "Akademi, akademi-sanayi veya sanayiye yönelik uluslararası ikili/çok taraflı çağrılar açılır (PRIMA, M-ERANET vb.).",
      anahtarKelimeler: ["1071", "ikili işbirliği", "uluslararası", "yurt dışı ortak", "konsorsiyum", "prima", "belmont"],
      resmiLink: "https://tubitak.gov.tr/tr/destekler/akademik/uluslararasi-destek-programlari/1071-uluslararasi-arastirma-fonlarindan-yararlanma-kapasitesinin-ve-uluslararasi-ar-ge-isbirliklerine-katilimin-arttirilmasina-yonelik-destek-programi"
    },
    {
      id: "tubitak-3005", kategori: "B", kurum: "TÜBİTAK ARDEB", kod: "3005 (A / B)",
      ad: "Sosyal ve Beşerî Bilimlerde Yenilikçi Çözümler Araştırma Projeleri",
      ozet: "Sosyal ve beşerî bilimlerde politika geliştirme (3005-A) ile teknolojik ilerlemelerin toplumsal etkileri (3005-B) odaklı projeleri destekler.",
      kimler: ["akademisyen", "arastirmaci"], doktoraGerekli: true, sadeceSosyal: true,
      sadeceKamuArastirma: true,
      alanlar: ["sosyal_bilimler", "egitim_bilimleri", "finans_ekonomi", "turizm_hizmet"],
      amaclar: ["bilimsel_arastirma", "fizibilite_danismanlik", "dijital_donusum"],
      isbirligi: ["bireysel", "universite_ici", "kamu_belediye_paydas"],
      maxButceTL: 1200000, butceMetin: "1.200.000 TL (Burs dahil; PTİ ve Kurum Hissesi hariç)",
      maxSureAy: 24, sureMetin: "24 Ay", surekliAcik: true, basvuruDonemi: "Sürekli Açık",
      portal: "ardeb",
      ozelNot: "3005-A Politika Geliştirme ve 3005-B Teknolojik İlerlemelerin Toplumsal Etkileri olmak üzere iki modül halinde uygulanır.",
      anahtarKelimeler: ["3005", "3005-a", "3005-b", "sosyal bilimler", "beşeri", "kamu politikası", "toplumsal", "eğitim", "ekonomi"],
      resmiLink: "https://tubitak.gov.tr/tr/destekler/akademik/ulusal-destek-programlari/3005-politika-gelistirme-modulu"
    },
    {
      id: "tubitak-3501", kategori: "B", kurum: "TÜBİTAK ARDEB", kod: "3501",
      ad: "Kariyer Geliştirme Programı",
      ozet: "Kariyerlerine yeni başlayan doktoralı bilim insanlarının bağımsız araştırma projelerini teşvik eder ve destekler.",
      kimler: ["akademisyen", "arastirmaci"], doktoraIlk7YilGerekli: true, sadeceKamuArastirma: true,
      amaclar: ["bilimsel_arastirma", "yeni_urun", "yapay_zeka", "dijital_donusum", "yesil_donusum", "saglik_urun"],
      isbirligi: ["bireysel", "universite_ici"],
      maxButceTL: 1500000, butceMetin: "1.500.000 TL (Burs dahil; PTİ ve Kurum Hissesi hariç)",
      maxSureAy: 36, sureMetin: "36 Ay", surekliAcik: true, basvuruDonemi: "Sürekli Açık",
      portal: "ardeb",
      ozelNot: "Doktora veya eşdeğer derecenin alındığı tarihi izleyen ilk 7 yıl içinde ve kadrolu/tam zamanlı personel olunmalıdır.",
      anahtarKelimeler: ["3501", "kariyer", "doktora", "ilk 7 yıl", "genç araştırmacı", "ilk proje"],
      resmiLink: "https://tubitak.gov.tr/tr/destekler/akademik/ulusal-destek-programlari/3501-kariyer-gelistirme-programi"
    },
    {
      id: "tubitak-2218", kategori: "B", kurum: "TÜBİTAK BİDEB", kod: "2218",
      ad: "Yurt İçi Doktora Sonrası Araştırma Burs Programı",
      ozet: "Doktora veya tıpta uzmanlık derecesini son 7 yıl içinde almış araştırmacıların Türkiye’deki üniversite veya kamu Ar-Ge kurumlarında doktora sonrası araştırma yapmasını destekler.",
      kimler: ["akademisyen", "tip_uzmani", "arastirmaci"], doktoraIlk7YilGerekli: true,
      amaclar: ["lisansustu_burs", "bilimsel_arastirma"],
      isbirligi: ["bireysel", "universite_ici"],
      maxButceTL: 1219000, butceMetin: "43.500 TL/ay burs + 175.000 TL araştırma desteği (2026)", destekTuru: "burs_ayni",
      maxSureAy: 24, sureMetin: "6 – 24 Ay", donemler: ["q2", "q4"], basvuruDonemi: "Yılda 2 Dönem",
      portal: "ebideb",
      ozelNot: "Doktora/uzmanlık tarihinden itibaren ilk 7 yıl içinde olan T.C. vatandaşı veya Mavi Kartlı araştırmacılar başvurabilir.",
      anahtarKelimeler: ["2218", "postdoc", "doktora sonrası", "burs", "kariyer", "yurt içi"],
      resmiLink: "https://tubitak.gov.tr/tr/burslar/doktora-sonrasi/arastirma-burs-programlari/2218-yurt-ici-doktora-sonrasi-arastirma-burs-programi"
    },
    {
      id: "tubitak-2219", kategori: "B", kurum: "TÜBİTAK BİDEB", kod: "2219",
      ad: "Yurt Dışı Doktora Sonrası Araştırma Burs Programı",
      ozet: "Doktora dereceli araştırmacıların yurt dışındaki öncü üniversite veya araştırma merkezlerinde uluslararası iş birliğiyle araştırma yürütmesini destekler.",
      kimler: ["akademisyen", "tip_uzmani", "arastirmaci"], doktoraGerekli: true, yabanciDilGerekli: true,
      amaclar: ["lisansustu_burs", "uluslararasi_konsorsiyum", "bilimsel_arastirma"],
      isbirligi: ["uluslararasi_ikili", "bireysel"],
      butceMetin: "Aylık yurt dışı burs + yol ve sağlık sigortası desteği", destekTuru: "burs_ayni",
      maxSureAy: 12, sureMetin: "En fazla 12 Ay", donemler: ["q2", "q4"], basvuruDonemi: "Yılda 2 Dönem",
      portal: "ebideb",
      ozelNot: "YDS/YÖKDİL en az 65 puan ve QS/THE ilk 100 üniversite veya nitelikli araştırma kuruluşundan davet mektubu gerekir.",
      anahtarKelimeler: ["2219", "postdoc", "yurt dışı", "doktora sonrası", "burs", "uluslararası"],
      resmiLink: "https://tubitak.gov.tr/tr/burslar/doktora-sonrasi/arastirma-burs-programlari/2219-yurt-disi-doktora-sonrasi-arastirma-burs-programi"
    },
    {
      id: "tubitak-2232", kategori: "B", kurum: "TÜBİTAK BİDEB", kod: "2232 (A / B)",
      ad: "Uluslararası Lider ve Genç Araştırmacılar Programı",
      ozet: "Yurt dışında üst düzey araştırma deneyimi kazanmış nitelikli araştırmacıların Türkiye’deki üniversite, kamu veya özel Ar-Ge merkezlerine gelerek araştırma grubu kurmasını destekler.",
      kimler: ["akademisyen", "tip_uzmani", "arastirmaci", "sanayici"], doktoraGerekli: true,
      ozelArgeUygun: true,
      amaclar: ["lisansustu_burs", "bilimsel_arastirma", "uluslararasi_konsorsiyum"],
      isbirligi: ["universite_ici", "universite_sanayi", "uluslararasi_ikili"],
      butceMetin: "Aylık lider bursu + araştırma başlangıç paketi + bursiyer desteği", destekTuru: "burs_ayni",
      maxSureAy: 36, sureMetin: "24 – 36 Ay", donemler: ["q1", "q3"], basvuruDonemi: "TÜBİTAK BİDEB çağrı takvimine göre",
      portal: "tybs",
      ozelNot: "2232-A deneyimli lider araştırmacılar, 2232-B ise 40 yaş altı genç araştırmacılar için açılır.",
      anahtarKelimeler: ["2232", "2232-a", "2232-b", "lider araştırmacı", "tersine beyin göçü", "uluslararası", "burs"],
      resmiLink: "https://tubitak.gov.tr/tr/burslar/doktora-sonrasi/arastirma-burs-programlari/2232-uluslararasi-lider-arastirmacilar-programi"
    },
    {
      id: "tubitak-2236a", kategori: "B", kurum: "TÜBİTAK / AB MSCA", kod: "2236-A (CoCirculation3)",
      ad: "Uluslararası Deneyimli Araştırmacı Dolaşımı Destek Programı",
      ozet: "MSCA COFUND eş finansmanıyla yurt dışından deneyimli doktoralı araştırmacıların Türkiye’deki üniversite ve Ar-Ge kuruluşlarında araştırma yürütmesini destekler.",
      kimler: ["akademisyen", "tip_uzmani", "arastirmaci", "sanayici"], doktoraGerekli: true,
      ozelArgeUygun: true,
      amaclar: ["lisansustu_burs", "uluslararasi_konsorsiyum", "bilimsel_arastirma"],
      isbirligi: ["uluslararasi_ikili", "universite_ici", "universite_sanayi"],
      butceMetin: "Avro bazlı aylık yaşam, aile, araştırma ve eğitim ödeneği", destekTuru: "burs_ayni",
      maxSureAy: 24, sureMetin: "24 Ay", donemler: ["q3", "q4"], basvuruDonemi: "CoCirculation3 yıllık çağrı dönemleri",
      portal: "tybs",
      ozelNot: "Son 3 yılda Türkiye’de 12 aydan fazla bulunmamış doktoralı araştırmacılar için Samsun Üniversitesi ev sahibi kurum olabilir.",
      anahtarKelimeler: ["2236", "2236-a", "cocirculation", "msca", "cofund", "dolaşım", "burs"],
      resmiLink: "https://tubitak.gov.tr/tr/burslar/doktora-sonrasi/arastirma-burs-programlari/2236a-uluslararasi-deneyimli-arastirmaci-dolasimi-destek-programi"
    },
    /* ---------------- C. SANAYİ, PATENT & GİRİŞİMCİLİK (18) ---------------- */
    {
      id: "tubitak-1501", kategori: "C", kurum: "TÜBİTAK TEYDEB", kod: "1501",
      ad: "TÜBİTAK Sanayi Ar-Ge Projeleri Destekleme Programı",
      ozet: "KOBİ ölçeğindeki sermaye şirketlerinin tüm sektörlerdeki proje esaslı Ar-Ge, teknoloji geliştirme ve yenilikçilik faaliyetlerini destekler.",
      kimler: ["sanayici", "girisimci", "arastirmaci"], sadeceOzelArge: true, sirketGerekli: true,
      kobiSarti: true,
      alanlar: ["muhendislik", "yazilim_bilisim", "yapay_zeka_veri", "tarim_gida", "cevre_iklim", "havacilik_savunma", "tip_saglik", "turizm_hizmet", "finans_ekonomi"],
      amaclar: ["yeni_urun", "surec_iyilestirme", "yapay_zeka", "dijital_donusum", "yesil_donusum", "saglik_urun"],
      isbirligi: ["bireysel", "universite_sanayi", "firma_ortaklik"],
      maxButceTL: 20000000, butceMetin: "TÜBİTAK hibe tavanı: 20.000.000 TL (İlk 5 proje %75 | 6.+ proje %60)", destekTuru: "kismi_hibe",
      maxSureAy: 36, sureMetin: "36 Ay", donemler: ["q1", "q3"], basvuruDonemi: "Yılda 2 Kez (Ocak ve Temmuz)",
      portal: "eteydeb", ttoBirimi: "usi",
      ozelNot: "Yalnızca KOBİ ölçeğindeki Türkiye’de yerleşik sermaye şirketleri başvurabilir; proje bütçe sınırı olmadan hibe tavanı 20M TL’dir.",
      anahtarKelimeler: ["1501", "sanayi", "kobi", "arge", "yenilik", "üretim", "makine", "yazılım"],
      resmiLink: "https://tubitak.gov.tr/tr/destekler/sanayi/ulusal-destek-programlari/1501-tubitak-sanayi-ar-ge-projeleri-destekleme-programi"
    },
    {
      id: "tubitak-1503", kategori: "C", kurum: "TÜBİTAK TEYDEB", kod: "1503",
      ad: "Proje Pazarları Destekleme Programı",
      ozet: "Üniversite, araştırma ve özel sektör temsilcilerini proje fikirleri etrafında buluşturan ulusal veya uluslararası proje pazarı etkinliklerini destekler.",
      kimler: ["akademisyen", "kamu_kurumu", "stk_oda"],
      amaclar: ["etkinlik_duzenleme", "bilim_senligi_okul"],
      isbirligi: ["kamu_belediye_paydas", "universite_sanayi"],
      maxButceTL: 250000, butceMetin: "200.000 TL (Ulusal) | 250.000 TL (Uluslararası) — %100 Hibe",
      maxSureAy: 12, sureMetin: "12 Ay", surekliAcik: true, basvuruDonemi: "Sürekli Açık (KEP ile başvuru)",
      ttoBirimi: "usi",
      ozelNot: "En az bir üniversite ile TSO veya ihracatçı birliği katılımcı ortaklığı zorunludur.",
      anahtarKelimeler: ["1503", "proje pazarı", "etkinlik", "ticaret odası", "işbirliği", "fuar"],
      resmiLink: "https://tubitak.gov.tr/tr/destekler/sanayi/ulusal-destek-programlari/1503-proje-pazarlari-destekleme-programi"
    },
    {
      id: "tubitak-1505", kategori: "C", kurum: "TÜBİTAK TEYDEB", kod: "1505",
      ad: "Üniversite–Sanayi İşbirliği Destek Programı",
      ozet: "Üniversite ve kamu araştırma merkezlerindeki bilgi birikiminin müşteri kuruluş sanayi firmasının ihtiyacına göre ürüne/sürece dönüştürülmesini destekler.",
      kimler: ["akademisyen", "arastirmaci", "sanayici", "kamu_kurumu", "hastane"], ozelArgeUygun: true,
      alanlar: ["muhendislik", "yazilim_bilisim", "yapay_zeka_veri", "tarim_gida", "cevre_iklim", "havacilik_savunma", "tip_saglik", "turizm_hizmet"],
      amaclar: ["yeni_urun", "surec_iyilestirme", "yapay_zeka", "dijital_donusum", "yesil_donusum", "saglik_urun"],
      isbirligi: ["universite_sanayi"],
      maxButceTL: 2300000, butceMetin: "TÜBİTAK max 2.300.000 TL (KOBİ %75 / Büyük %60 Hibe)", destekTuru: "kismi_hibe",
      maxSureAy: 24, sureMetin: "24 Ay", surekliAcik: true, basvuruDonemi: "Sürekli Açık",
      portal: "eteydeb", ttoBirimi: "usi",
      ozelNot: "Üniversite/araştırma kuruluşu ile Türkiye’de yerleşik müşteri sermaye şirketi ortak başvurur.",
      anahtarKelimeler: ["1505", "üniversite sanayi", "müşteri kuruluş", "ticarileştirme", "teknoloji transferi"],
      resmiLink: "https://tubitak.gov.tr/tr/destekler/sanayi/ulusal-destek-programlari/1505-universite-sanayi-isbirligi-destek-programi"
    },
    {
      id: "tubitak-1507", kategori: "C", kurum: "TÜBİTAK TEYDEB", kod: "1507",
      ad: "TÜBİTAK KOBİ Ar-Ge Başlangıç Destek Programı",
      ozet: "KOBİ’lerin ilk Ar-Ge projelerini, yeni ürün geliştirme veya mevcut ürün/süreç iyileştirme kapasitelerini oluşturmalarını destekler.",
      kimler: ["sanayici", "girisimci", "arastirmaci"], sadeceOzelArge: true, sirketGerekli: true,
      kobiSarti: true,
      alanlar: ["muhendislik", "yazilim_bilisim", "yapay_zeka_veri", "tarim_gida", "cevre_iklim", "havacilik_savunma", "tip_saglik", "turizm_hizmet", "finans_ekonomi"],
      amaclar: ["yeni_urun", "surec_iyilestirme", "yapay_zeka", "dijital_donusum", "yesil_donusum"],
      isbirligi: ["bireysel", "universite_sanayi", "firma_ortaklik"],
      maxButceTL: 3500000, butceMetin: "TÜBİTAK max 3.500.000 TL (KOBİ için %75 Hibe)", destekTuru: "kismi_hibe",
      maxSureAy: 18, sureMetin: "18 Ay", donemler: ["q1", "q3"], basvuruDonemi: "Yılda 2 Kez (Ocak ve Temmuz)",
      portal: "eteydeb", ttoBirimi: "usi",
      ozelNot: "Yalnızca KOBİ ölçeğindeki Türkiye’de yerleşik sermaye şirketlerinin başlangıç Ar-Ge projelerine yöneliktir.",
      anahtarKelimeler: ["1507", "kobi", "ilk arge", "başlangıç", "prototip", "iyileştirme", "yazılım"],
      resmiLink: "https://tubitak.gov.tr/tr/destekler/sanayi/ulusal-destek-programlari/1507-tubitak-kobi-ar-ge-baslangic-destek-programi"
    },
    {
      id: "tubitak-1509", kategori: "C", kurum: "TÜBİTAK TEYDEB", kod: "1509",
      ad: "TÜBİTAK Uluslararası Sanayi Ar-Ge Projeleri Destekleme Programı",
      ozet: "Uluslararası ortaklı Ar-Ge ve yenilik projeleri yürüten KOBİ ve büyük ölçekli sermaye şirketlerini destekler.",
      kimler: ["sanayici", "girisimci", "arastirmaci"], sadeceOzelArge: true, sirketGerekli: true,
      ustLimitsiz: true,
      alanlar: ["muhendislik", "yazilim_bilisim", "yapay_zeka_veri", "tarim_gida", "cevre_iklim", "havacilik_savunma", "tip_saglik"],
      amaclar: ["uluslararasi_konsorsiyum", "yeni_urun", "yapay_zeka", "yesil_donusum"],
      isbirligi: ["uluslararasi_ikili", "uluslararasi_konsorsiyum", "firma_ortaklik"],
      butceMetin: "Üst limit yok (KOBİ %75 / Büyük %60 Hibe)", destekTuru: "kismi_hibe",
      maxSureAy: 36, sureMetin: "36 Ay (Çağrıya göre)", surekliAcik: true, basvuruDonemi: "Sürekli Açık",
      portal: "eteydeb", ttoBirimi: "usi",
      ozelNot: "EUREKA Network ve küme çağrıları kapsamında Türkiye’de yerleşik KOBİ ve sermaye şirketleri başvurur.",
      anahtarKelimeler: ["1509", "uluslararası sanayi", "ihracat", "eureka", "global", "döngüsel"],
      resmiLink: "https://tubitak.gov.tr/tr/destekler/sanayi/uluslararasi-ortakli-destek-programlari/1509-tubitak-uluslararasi-sanayi-ar-ge-projeleri-destekleme-programi"
    },
    {
      id: "tubitak-1511", kategori: "C", kurum: "TÜBİTAK / Bakanlık", kod: "1511 (Hamle)",
      ad: "Öncelikli Alanlar (Teknoloji Odaklı Sanayi Hamlesi Programı)",
      ozet: "Orta-yüksek ve yüksek teknoloji seviyeli, katma değeri yüksek kritik ürünlerin yerli üretim ve yatırım projelerini uçtan uca destekler.",
      kimler: ["sanayici", "arastirmaci"], sadeceOzelArge: true, sirketGerekli: true, ustLimitsiz: true,
      alanlar: ["muhendislik", "yazilim_bilisim", "havacilik_savunma", "tip_saglik", "cevre_iklim", "tarim_gida"],
      amaclar: ["kapasite_yatirim", "yeni_urun", "yapay_zeka", "yesil_donusum"],
      isbirligi: ["bireysel", "universite_sanayi", "firma_ortaklik"],
      butceMetin: "Üst limit yok (%60 – %75 Ar-Ge + yatırım teşviki)", destekTuru: "kismi_hibe",
      maxSureAy: 36, sureMetin: "Genellikle 36 Ay", basvuruDonemi: "Sanayi ve Teknoloji Bakanlığı çağrı dönemlerinde",
      basvuruPortali: "https://www.hamle.gov.tr/", ttoBirimi: "usi",
      ozelNot: "Türkiye’de yerleşik tüm sermaye şirketleri stratejik yatırım ve üretim çağrılarına başvurabilir.",
      anahtarKelimeler: ["1511", "hamle", "yüksek teknoloji", "yatırım", "yerli üretim", "stratejik", "savunma", "havacılık"],
      resmiLink: "https://tubitak.gov.tr/tr/destekler/sanayi/ulusal-destek-programlari/1511-tubitak-oncelikli-alanlar-arastirma-teknoloji-gelistirme-ve-yenilik-p-d-pteknoloji-odakli-sanayi-hamlesi-programi"
    },
    {
      id: "tubitak-1602", kategori: "C", kurum: "TÜBİTAK", kod: "1602",
      ad: "TÜBİTAK Patent Destek Programı",
      ozet: "Ulusal ve uluslararası patent başvurularının tescil, araştırma, inceleme ve vekillik süreçlerini teşvik ederek patent sayısını artırmayı amaçlar.",
      kimler: ["akademisyen", "tip_uzmani", "arastirmaci", "ogrenci", "girisimci", "mezun_takim", "sanayici", "kamu_kurumu"],
      ogrenciDuzeyi: ["onlisans", "lisans", "yukseklisans", "doktora", "tipta_uzmanlik", "dis_uzmanlik"],
      ozelArgeUygun: true,
      amaclar: ["patent_tescil", "yeni_urun", "saglik_urun"],
      isbirligi: ["bireysel", "universite_ici", "universite_sanayi"],
      maxButceTL: 250000, butceMetin: "Başvuru türüne göre (TÜRKPATENT / PCT / EPO) belirlenen hibe limitleri",
      maxSureAy: 12, sureMetin: "Patent tescil aşamalarına göre", surekliAcik: true, basvuruDonemi: "Sürekli Açık",
      basvuruPortali: "https://tto.samsun.edu.tr/fsmh/", ttoBirimi: "fsmh",
      ozelNot: "Samsun-TTO Modül 4: FSMH Birimi üzerinden Buluş Bildirim Formu (BBF) ile patent/faydalı model danışmanlığı verilmektedir.",
      anahtarKelimeler: ["1602", "patent", "faydalı model", "buluş", "fsmh", "türkpatent", "tescil", "pct", "epo"],
      resmiLink: "https://tubitak.gov.tr/tr/destekler/sanayi/ulusal-destek-programlari/1602-tubitak-patent-destek-programi"
    },
    {
      id: "tubitak-1707", kategori: "C", kurum: "TÜBİTAK TEYDEB", kod: "1707",
      ad: "Siparişe Dayalı Ar-Ge Projeleri için KOBİ Destekleme Çağrısı",
      ozet: "Müşteri kuruluşun talep ettiği ve hızla ürüne dönüşebilecek ticarileşme potansiyeli yüksek Ar-Ge projelerinin tedarikçi KOBİ tarafından geliştirilmesini destekler.",
      kimler: ["sanayici", "arastirmaci"], sadeceOzelArge: true, sirketGerekli: true,
      amaclar: ["siparis_arge", "yeni_urun", "surec_iyilestirme", "yapay_zeka", "dijital_donusum", "yesil_donusum"],
      isbirligi: ["firma_ortaklik"],
      maxButceTL: 10000000, butceMetin: "Max 10.000.000 TL (%40 TÜBİTAK Hibe + %40 Müşteri + %20 Tedarikçi)", destekTuru: "kismi_hibe",
      maxSureAy: 24, sureMetin: "24 Ay", donemler: ["q1", "q2", "q3"], basvuruDonemi: "Yılda 3 Kez (Ocak, Mayıs, Eylül)",
      portal: "eteydeb", ttoBirimi: "usi",
      ozelNot: "Bir Müşteri Kuruluş (KOBİ/Büyük) ile en az bir Tedarikçi KOBİ ortak başvurur; üniversiteden danışmanlık/hizmet alımı desteklenir.",
      anahtarKelimeler: ["1707", "sipariş arge", "müşteri kuruluş", "tedarikçi", "kobi", "ticarileşme"],
      resmiLink: "https://tubitak.gov.tr/tr/destekler/sanayi/ulusal-destek-programlari/1707-siparise-dayali-ar-ge-projeleri-icin-kobi-destekleme-cagrisi"
    },
    {
      id: "tubitak-1711", kategori: "C", kurum: "TÜBİTAK TEYDEB", kod: "1711",
      ad: "Yapay Zekâ Ekosistem Çağrısı",
      ozet: "Yapay zekâ çözümüne ihtiyaç duyan müşteri kuruluşun, teknoloji sağlayıcı KOBİ ve üniversite araştırma laboratuvarı ile ortak yapay zekâ çözümleri geliştirmesini destekler.",
      kimler: ["sanayici", "akademisyen", "arastirmaci", "kamu_kurumu"], ozelArgeUygun: true,
      alanlar: ["yapay_zeka_veri", "yazilim_bilisim", "muhendislik", "tarim_gida", "cevre_iklim", "egitim_bilimleri", "finans_ekonomi", "tip_saglik"],
      amaclar: ["yapay_zeka", "dijital_donusum", "yeni_urun", "yesil_donusum"],
      isbirligi: ["universite_sanayi", "firma_ortaklik", "kamu_belediye_paydas"],
      maxButceTL: 10000000, butceMetin: "10.000.000 TL’ye kadar (Konsorsiyum — KOBİ/Büyük/Kamu kademeli hibe)", destekTuru: "kismi_hibe",
      maxSureAy: 24, sureMetin: "24 Ay", donemler: ["q2", "q3"], basvuruDonemi: "Yılda en az 1 çağrı (Haziran – Ağustos)",
      portal: "eteydeb", ttoBirimi: "usi",
      ozelNot: "Öncelikli alanlar: Akıllı Üretim, Akıllı Tarım-Gıda, FinTek, İklim-Sürdürülebilirlik, Akıllı Eğitim. Müşteri + KOBİ + Üniversite konsorsiyumu gerekir.",
      anahtarKelimeler: ["1711", "yapay zeka", "yapay zekâ", "makine öğrenmesi", "akıllı üretim", "akıllı tarım", "fintek", "yazılım"],
      resmiLink: "https://tubitak.gov.tr/tr/destekler/sanayi/ulusal-destek-programlari/1711-yapay-zeka-ekosistem-cagrisi"
    },
    {
      id: "tubitak-1812", kategori: "C", kurum: "TÜBİTAK TEYDEB", kod: "1812 (BiGG Yatırım)",
      ad: "Yatırım Tabanlı Girişimcilik Destek Programı (BiGG Yatırım / eski 1512)",
      ozet: "Teknoloji ve yenilik odaklı iş fikirlerinin uygulayıcı kuruluş eğitimleri sonrası Mükemmeliyet Mührü ile tohum öncesi yatırım alarak şirketleşmesini sağlar.",
      kimler: ["girisimci", "ogrenci", "akademisyen", "mezun_takim"],
      ogrenciDuzeyi: ["onlisans", "lisans", "yukseklisans", "doktora", "tipta_uzmanlik", "dis_uzmanlik"],
      sirketsizOlmali: true,
      alanlar: ["muhendislik", "yazilim_bilisim", "yapay_zeka_veri", "tip_saglik", "tarim_gida", "cevre_iklim", "havacilik_savunma", "turizm_hizmet", "finans_ekonomi"],
      amaclar: ["sirket_kurma", "yeni_urun", "yapay_zeka", "dijital_donusum", "yesil_donusum", "saglik_urun"],
      isbirligi: ["bireysel", "universite_ici"],
      maxButceTL: 1350000, butceMetin: "1.350.000 TL (2026 BiGG Fonu tohum öncesi yatırım desteği)", destekTuru: "kredi",
      maxSureAy: 18, sureMetin: "18 Ay", basvuruDonemi: "Yılda 2 Çağrı (Uygulayıcı Kuruluş üzerinden)",
      portal: "eteydeb", ttoBirimi: "girisim",
      ozelNot: "Henüz şirket kurmamış üniversite son sınıf öğrencileri, lisansüstü öğrenciler, akademisyenler ve mezunlar başvurabilir (eski 1512 programı 1812 BiGG Yatırım olarak güncellenmiştir).",
      anahtarKelimeler: ["1812", "1512", "bigg", "bigg yatırım", "girişim", "startup", "şirket kurma", "iş fikri", "kuluçka"],
      resmiLink: "https://tubitak.gov.tr/tr/destekler/sanayi/ulusal-destek-programlari/1812-yatirim-tabanli-girisimcilik-destek-programi-bigg-yatirim"
    },
    {
      id: "tubitak-1832", kategori: "C", kurum: "TÜBİTAK TEYDEB", kod: "1832",
      ad: "Sanayide Yeşil Dönüşüm Çağrısı",
      ozet: "Sanayi kuruluşlarının yeşil dönüşüm, karbon ayak izi azaltımı, enerji ve kaynak verimliliği odaklı Ar-Ge ve yenilik projelerini Dünya Bankası finansmanıyla destekler.",
      kimler: ["sanayici", "arastirmaci"], sadeceOzelArge: true, sirketGerekli: true,
      alanlar: ["cevre_iklim", "muhendislik", "tarim_gida", "turizm_hizmet"],
      amaclar: ["yesil_donusum", "surec_iyilestirme", "yeni_urun"],
      isbirligi: ["bireysel", "firma_ortaklik"],
      maxButceTL: 55000000, butceMetin: "Mikro/Küçük: 16M TL | Orta: 26M TL | Büyük: 55M TL (2026 güncel)", destekTuru: "geri_odemeli",
      maxSureAy: 24, sureMetin: "24 Ay", basvuruDonemi: "Yılda 2 – 3 Çağrı",
      portal: "eteydeb", ttoBirimi: "usi",
      ozelNot: "Kuruluş bazlı bütçe takibi uygulanır; faizsiz geri ödemeli destek (şartlar sağlandığında kısmen hibeye dönüşebilir).",
      anahtarKelimeler: ["1832", "yeşil dönüşüm", "karbon", "enerji verimliliği", "sürdürülebilirlik", "iklim", "atık"],
      resmiLink: "https://tubitak.gov.tr/tr/destekler/sanayi/ulusal-destek-programlari/1832-sanayide-yesil-donusum-cagrisi"
    },
    {
      id: "tubitak-1833", kategori: "C", kurum: "TÜBİTAK TEYDEB", kod: "1833 (SAYEM)",
      ad: "SAYEM Yeşil Dönüşüm Çağrısı",
      ozet: "Özel sektör öncülüğünde üniversite ve kamu iş birliğiyle Yeşil Mutabakat hedeflerine yönelik Ar-Ge ve Ürünleştirme Platformlarını destekler.",
      kimler: ["sanayici", "akademisyen", "arastirmaci", "kamu_kurumu"], ozelArgeUygun: true,
      alanlar: ["cevre_iklim", "muhendislik", "tarim_gida"],
      amaclar: ["yesil_donusum", "yeni_urun"],
      isbirligi: ["universite_sanayi", "firma_ortaklik", "kamu_belediye_paydas"],
      maxButceTL: 70000000, butceMetin: "KOBİ: 28M TL | Büyük: 70M TL | Üniversite/Kurum: 10M TL (%100) — Platform 300M TL", destekTuru: "geri_odemeli",
      maxSureAy: 36, sureMetin: "36 Ay", donemler: ["q2"], basvuruDonemi: "Yılda en az 1 çağrı (Nisan – Haziran)",
      portal: "eteydeb", ttoBirimi: "usi",
      ozelNot: "Özel sektör, üniversite ve kamu iş birliğiyle ürünleştirme yol haritası (ÜYH) ve platform kurulumu gerektirir.",
      anahtarKelimeler: ["1833", "sayem", "yeşil mutabakat", "yeşil dönüşüm", "platform", "konsorsiyum"],
      resmiLink: "https://tubitak.gov.tr/tr/destekler/sanayi/ulusal-destek-programlari/1833-sayem-yesil-donusum-cagrisi"
    },
    {
      id: "tubitak-gcip", kategori: "C", kurum: "TÜBİTAK / UNIDO", kod: "GCIP Türkiye",
      ad: "Küresel Temiz Teknolojiler Girişimcilik Programı (GCIP)",
      ozet: "Temiz enerji, döngüsel ekonomi, su/atık yönetimi ve iklim teknolojileri alanındaki girişimcilere uluslararası hızlandırıcı, mentorluk ve ödül desteği sağlar.",
      kimler: ["girisimci", "ogrenci", "mezun_takim", "sanayici"],
      ogrenciDuzeyi: ["lisans", "yukseklisans", "doktora"],
      alanlar: ["cevre_iklim", "muhendislik", "tarim_gida", "yazilim_bilisim"],
      amaclar: ["sirket_kurma", "yesil_donusum", "yeni_urun"],
      isbirligi: ["bireysel", "universite_ici"],
      maxButceTL: 300000, butceMetin: "Uluslararası hızlandırıcı + kadın girişimci kategorilerinde 300.000 TL’ye kadar ödül",
      maxSureAy: 12, sureMetin: "6 – 12 Ay hızlandırıcı", donemler: ["q2", "q3"], basvuruDonemi: "Yılda 1 Çağrı (İlkbahar – Yaz)",
      ttoBirimi: "girisim",
      ozelNot: "Temiz teknoloji odaklı erken aşama girişimler ve kadın girişimciler için 1812 BiGG ile uyumlu ek hızlandırıcı imkânı sunar.",
      anahtarKelimeler: ["gcip", "temiz teknoloji", "iklim", "yeşil girişim", "unido", "hızlandırıcı", "kadın girişimci"],
      resmiLink: "https://gcip.tubitak.gov.tr/"
    },
    {
      id: "kosgeb-girisimci", kategori: "C", kurum: "KOSGEB", kod: "Girişimci Destek",
      ad: "KOSGEB Girişimci Destek Programı (İş Kurma & İş Geliştirme)",
      ozet: "Yeni kurulan (0–3 yıl) teknoloji, imalat ve yazılım girişimlerine iş kurma hibesi ile 2.500.000 TL’ye kadar sıfır faizli iş geliştirme desteği sağlar.",
      kimler: ["girisimci", "sanayici"], sirketGerekli: true, yeniSirketOzel: true, kobiSarti: true,
      kosgebSarti: true,
      alanlar: ["muhendislik", "yazilim_bilisim", "yapay_zeka_veri", "tip_saglik", "tarim_gida", "cevre_iklim", "turizm_hizmet", "finans_ekonomi"],
      amaclar: ["sirket_kurma", "yeni_urun", "surec_iyilestirme", "dijital_donusum", "yapay_zeka"],
      isbirligi: ["bireysel"],
      maxButceTL: 2500000, butceMetin: "İş Geliştirme: 2.250.000 TL (Genç/Kadın: 2.500.000 TL, %80 Faizsiz) + İş Kurma Hibesi", destekTuru: "geri_odemeli",
      maxSureAy: 24, sureMetin: "24 Ay (+12 Ay ödemesiz)", basvuruDonemi: "KOSGEB dönemsel İş Geliştirme çağrıları",
      portal: "kosgeb", ttoBirimi: "girisim",
      ozelNot: "Kuruluş tarihinden itibaren en fazla 3 yıllık KOBİ’ler (imalat, telekomünikasyon, yazılım, Ar-Ge NACE kodları) başvurabilir.",
      anahtarKelimeler: ["kosgeb", "girişimci", "iş kurma", "iş geliştirme", "yeni şirket", "startup", "kobi"],
      resmiLink: "https://www.kosgeb.gov.tr/site/tr/genel/destekdetay/1231/girisimci-destek-programi"
    },
    {
      id: "kosgeb-kapasite", kategori: "C", kurum: "KOSGEB", kod: "Kapasite Geliştirme",
      ad: "KOSGEB Kapasite Geliştirme Destek Programı",
      ozet: "KOBİ’lerin verimlilik, üretim, pazar büyüklüğü ve kurumsal kapasitelerini artıran makine-teçhizat, yazılım ve personel yatırımlarını destekler.",
      kimler: ["sanayici", "girisimci"], sirketGerekli: true, kobiSarti: true, kosgebSarti: true,
      amaclar: ["kapasite_yatirim", "surec_iyilestirme", "dijital_donusum"],
      isbirligi: ["bireysel", "firma_ortaklik"],
      maxButceTL: 20000000, butceMetin: "20.000.000 TL kredi üst limiti (Savunma/EYDEP: 30M TL — 20 puan geri ödemesiz faiz desteği)", destekTuru: "kredi",
      maxSureAy: 24, sureMetin: "24 Ay proje (36 Ay kredi vadesi)", basvuruDonemi: "KOSGEB çağrı dönemlerinde çevrim içi",
      portal: "kosgeb", ttoBirimi: "girisim",
      ozelNot: "KOSGEB veri tabanına kayıtlı aktif KOBİ statüsündeki yerleşik işletmeler başvurabilir.",
      anahtarKelimeler: ["kosgeb", "kapasite", "ölçek büyütme", "kredi", "yatırım", "makine", "kobi", "savunma", "eydep"],
      resmiLink: "https://www.kosgeb.gov.tr/site/tr/genel/destekdetay/9200/kapasite-gelistirme-destek-programi"
    },
    {
      id: "kosgeb-yesil-sanayi", kategori: "C", kurum: "KOSGEB", kod: "Yeşil Sanayi",
      ad: "KOSGEB Yeşil Sanayi Destek Programı",
      ozet: "İmalat sanayi KOBİ’lerinin temiz ve döngüsel ekonomi, enerji/su/hammadde verimliliği ve güneş enerjisi yatırımlarını Dünya Bankası iş birliğiyle destekler.",
      kimler: ["sanayici", "girisimci"], sirketGerekli: true, kobiSarti: true, kosgebSarti: true,
      alanlar: ["cevre_iklim", "muhendislik", "tarim_gida"],
      amaclar: ["yesil_donusum", "surec_iyilestirme", "kapasite_yatirim"],
      isbirligi: ["bireysel"],
      maxButceTL: 7000000, butceMetin: "7.000.000 TL üst limit (%70 Faizsiz Geri Ödemeli)", destekTuru: "geri_odemeli",
      maxSureAy: 12, sureMetin: "12 Ay (+12 Ay ödemesiz)", basvuruDonemi: "KOSGEB Temiz ve Döngüsel Ekonomi çağrı dönemleri",
      portal: "kosgeb", ttoBirimi: "usi",
      ozelNot: "Asgari proje bütçesi 1.000.000 TL olup zamanında ödenen taksitlere faiz/komisyon uygulanmaz.",
      anahtarKelimeler: ["kosgeb", "yeşil sanayi", "enerji verimliliği", "güneş enerjisi", "döngüsel ekonomi", "karbon"],
      resmiLink: "https://www.kosgeb.gov.tr/site/tr/genel/destekdetay/9022/yesil-sanayi-destek-programi"
    },
    {
      id: "kosgeb-dijital", kategori: "C", kurum: "KOSGEB", kod: "Dijital Dönüşüm",
      ad: "KOSGEB KOBİ Dijital Dönüşüm Destek Programı",
      ozet: "KOBİ’lerin dijital olgunluk değerlendirmesi sonrasında ERP, otomasyon, bulut, siber güvenlik ve dijital iş süreci yatırımlarını faiz/kâr payı desteğiyle fonlar.",
      kimler: ["sanayici", "girisimci"], sirketGerekli: true, kobiSarti: true, kosgebSarti: true,
      alanlar: ["yazilim_bilisim", "yapay_zeka_veri", "muhendislik", "turizm_hizmet", "finans_ekonomi", "tarim_gida"],
      amaclar: ["dijital_donusum", "surec_iyilestirme", "yapay_zeka"],
      isbirligi: ["bireysel"],
      maxButceTL: 20000000, butceMetin: "20.000.000 TL kredi üst limiti (Geri ödemesiz faiz/kâr payı desteği)", destekTuru: "kredi",
      maxSureAy: 36, sureMetin: "36 Aya kadar vade", basvuruDonemi: "KOSGEB çevrim içi başvuru dönemleri",
      portal: "kosgeb", ttoBirimi: "usi",
      ozelNot: "KOSGEB veri tabanına kayıtlı KOBİ’ler dijital dönüşüm yol haritası ile başvurabilir.",
      anahtarKelimeler: ["kosgeb", "dijital dönüşüm", "erp", "yazılım", "otomasyon", "dijitalleşme", "kobi"],
      resmiLink: "https://www.kosgeb.gov.tr/site/tr/genel/destekdetay/9144/kobi-dijital-donusum-destek-programi"
    },
    {
      id: "kosgeb-kuresel", kategori: "C", kurum: "KOSGEB", kod: "Küresel Rekabetçilik",
      ad: "KOSGEB Küresel Rekabetçilik Destek Programı",
      ozet: "Orta-yüksek ve yüksek teknoloji düzeyindeki KOBİ’lerin uluslararası tedarik zincirlerine entegrasyonunu ve ihracat ölçekli ticarileştirme yatırımlarını destekler.",
      kimler: ["sanayici"], sirketGerekli: true, kobiSarti: true, kosgebSarti: true,
      alanlar: ["muhendislik", "yazilim_bilisim", "havacilik_savunma", "tip_saglik", "cevre_iklim"],
      amaclar: ["kapasite_yatirim", "yeni_urun", "uluslararasi_konsorsiyum"],
      isbirligi: ["bireysel", "firma_ortaklik"],
      maxButceTL: 75000000, butceMetin: "75.000.000 TL kredi üst limiti (20 puana kadar geri ödemesiz faiz desteği)", destekTuru: "kredi",
      maxSureAy: 24, sureMetin: "24 Ay proje (36 Ay kredi vadesi)", basvuruDonemi: "KOSGEB çağrı dönemlerinde",
      portal: "kosgeb", ttoBirimi: "usi",
      ozelNot: "Asgari kredi alt limiti 30.000.000 TL olup ihracat ve yüksek teknoloji ölçeklendirme projelerine yöneliktir.",
      anahtarKelimeler: ["kosgeb", "küresel rekabetçilik", "ihracat", "ölçek büyütme", "yüksek teknoloji", "yatırım"],
      resmiLink: "https://www.kosgeb.gov.tr/site/tr/genel/destekdetay/9206/kuresel-rekabetcilik-destek-programi"
    },
    /* ---------------- D. SAĞLIK ALANINA ÖZEL — TÜSEB (9) ---------------- */
    {
      id: "tuseb-a1", kategori: "D", kurum: "TÜSEB", kod: "A1",
      ad: "A Grubu A1 — Lisans Öğrencileri Sağlık Ar-Ge Destek Programı",
      ozet: "Üniversitelerde öğrenim gören lisans öğrencilerinin insan sağlığına yönelik yenilikçi proje geliştirmesini destekler.",
      kimler: ["ogrenci"], ogrenciDuzeyi: ["lisans"], danismanGerekli: true, sadeceSaglik: true,
      alanlar: ["tip_saglik", "dis_hekimligi", "fen_bilimleri", "muhendislik"],
      amaclar: ["saglik_urun", "bilimsel_arastirma", "yeni_urun"],
      isbirligi: ["universite_ici", "bireysel"],
      maxButceTL: 75000, butceMetin: "75.000 TL (2026 güncel TÜSEB A1 üst limiti)",
      maxSureAy: 12, sureMetin: "12 Ay", donemler: ["q1", "q2"], basvuruDonemi: "Yılda 1 Kez (Mart – Nisan)",
      portal: "tbys",
      ozelNot: "Doktora dereceli akademik danışman ve birim yetkilisi destek mektubu zorunludur.",
      anahtarKelimeler: ["tüseb", "a1", "lisans", "sağlık", "tıp", "medikal", "öğrenci"],
      resmiLink: "https://proje-destek.tuseb.gov.tr/a-grubu-proje-destekleri"
    },
    {
      id: "tuseb-a2", kategori: "D", kurum: "TÜSEB", kod: "A2",
      ad: "A Grubu A2 — Yüksek Lisans Öğrencileri Sağlık Ar-Ge Desteği",
      ozet: "Yüksek lisans öğrencilerinin sağlık alanında ürün geliştirmeye yönelik öncü kısa süreli araştırma projelerini destekler.",
      kimler: ["ogrenci"], ogrenciDuzeyi: ["yukseklisans"], danismanGerekli: true, sadeceSaglik: true,
      alanlar: ["tip_saglik", "dis_hekimligi", "fen_bilimleri", "muhendislik"],
      amaclar: ["saglik_urun", "doktora_tezi", "bilimsel_arastirma", "yeni_urun"],
      isbirligi: ["universite_ici", "bireysel"],
      maxButceTL: 300000, butceMetin: "300.000 TL (%100 Hibe)",
      maxSureAy: 12, sureMetin: "12 Ay", donemler: ["q1"], basvuruDonemi: "Yılda 1 Kez (Şubat – Mart)",
      portal: "tbys",
      ozelNot: "Doktoralı akademik danışman ve birim yetkilisi destek mektubu zorunludur.",
      anahtarKelimeler: ["tüseb", "a2", "yüksek lisans", "sağlık", "biyomedikal", "ürün"],
      resmiLink: "https://files.tuseb.gov.tr/tuseb/files/tbys/2026-A2.pdf"
    },
    {
      id: "tuseb-a3", kategori: "D", kurum: "TÜSEB", kod: "A3",
      ad: "A Grubu A3 — Uzmanlık ve Doktora Öğrencileri Sağlık Ar-Ge Desteği",
      ozet: "Doktora, tıpta uzmanlık ve diş hekimliğinde uzmanlık öğrencilerinin sağlıkta ürün odaklı kısa süreli projelerini destekler.",
      kimler: ["ogrenci"], ogrenciDuzeyi: ["doktora", "tipta_uzmanlik", "dis_uzmanlik"], danismanGerekli: true,
      sadeceSaglik: true,
      alanlar: ["tip_saglik", "dis_hekimligi", "fen_bilimleri", "muhendislik"],
      amaclar: ["saglik_urun", "doktora_tezi", "bilimsel_arastirma", "yeni_urun"],
      isbirligi: ["universite_ici", "bireysel"],
      maxButceTL: 400000, butceMetin: "400.000 TL (%100 Hibe)",
      maxSureAy: 18, sureMetin: "18 Ay", donemler: ["q1", "q2"], basvuruDonemi: "Yılda 1 Kez (Mart – Nisan)",
      portal: "tbys",
      ozelNot: "Doktora, tıpta uzmanlık veya diş hekimliğinde uzmanlık öğrencileri doktoralı danışmanla başvurur.",
      anahtarKelimeler: ["tüseb", "a3", "uzmanlık", "tıp", "diş hekimliği", "doktora", "sağlık"],
      resmiLink: "https://files.tuseb.gov.tr/tuseb/files/tbys/2026-A3-01.pdf"
    },
    {
      id: "tuseb-a4a", kategori: "D", kurum: "TÜSEB", kod: "A4-A",
      ad: "A Grubu A4-A — Akademiye Yönelik Sağlık Ar-Ge Destek Programı",
      ozet: "Üniversite, kamu araştırma enstitüsü ve eğitim-araştırma hastanelerinde görevli doktoralı/uzman araştırmacıların sağlık Ar-Ge projelerini destekler.",
      kimler: ["akademisyen", "tip_uzmani", "arastirmaci", "hastane", "kamu_kurumu"], doktoraGerekli: true,
      sadeceSaglik: true, sadeceKamuArastirma: true,
      alanlar: ["tip_saglik", "dis_hekimligi", "fen_bilimleri", "muhendislik"],
      amaclar: ["saglik_urun", "bilimsel_arastirma", "yeni_urun"],
      isbirligi: ["bireysel", "universite_ici"],
      maxButceTL: 500000, butceMetin: "500.000 TL (%100 Hibe)",
      maxSureAy: 12, sureMetin: "12 Ay", donemler: ["q1"], basvuruDonemi: "Yılda 1 Kez (Şubat – Mart)",
      portal: "tbys",
      ozelNot: "Üniversite/hastanede en az doktora veya tıpta uzmanlık, diğer kamu kurumlarında 4 yıllık lisans mezunu yürütücü olabilir.",
      anahtarKelimeler: ["tüseb", "a4-a", "sağlık", "akademi", "hastane", "klinik"],
      resmiLink: "https://files.tuseb.gov.tr/tuseb/files/tbys/2026-A4-A.pdf"
    },
    {
      id: "tuseb-a4u", kategori: "D", kurum: "TÜSEB", kod: "A4-U",
      ad: "A Grubu A4-U — Tıp Branşları Uzmanlıkları (Mecburi Hizmeti Tamamlayan)",
      ozet: "Zorunlu devlet hizmet yükümlülüğünü tamamlamış tıp/diş hekimliği branşı uzmanlarının ürün odaklı kısa süreli projelerini destekler.",
      kimler: ["tip_uzmani", "hastane"], uzmanlikDurumuGerekli: "tamamladi", sadeceSaglik: true,
      alanlar: ["tip_saglik", "dis_hekimligi"],
      amaclar: ["saglik_urun", "bilimsel_arastirma", "yeni_urun"],
      isbirligi: ["bireysel", "universite_ici"],
      maxButceTL: 500000, butceMetin: "500.000 TL (2026 güncel TÜSEB A4-U üst limiti)",
      maxSureAy: 12, sureMetin: "12 Ay", donemler: ["q1"], basvuruDonemi: "Yılda 1 Kez (Şubat – Mart)",
      portal: "tbys",
      ozelNot: "Uzmanlık sonrası zorunlu devlet hizmet yükümlülüğünü tamamlamış uzman hekimlere yöneliktir.",
      anahtarKelimeler: ["tüseb", "a4-u", "tıp uzmanı", "hekim", "klinik", "sağlık"],
      resmiLink: "https://files.tuseb.gov.tr/tuseb/files/tbys/a4-u-uzman.pdf"
    },
    {
      id: "tuseb-a4um", kategori: "D", kurum: "TÜSEB", kod: "A4-UM",
      ad: "A Grubu A4-UM — Mecburi Hizmetteki Tıp Branşları Uzmanlıkları",
      ozet: "Halen zorunlu devlet hizmet yükümlülüğünü sürdüren tıp branşı uzmanlarının ürün odaklı kısa süreli araştırma projelerini destekler.",
      kimler: ["tip_uzmani", "hastane"], uzmanlikDurumuGerekli: "mecburi", sadeceSaglik: true,
      alanlar: ["tip_saglik", "dis_hekimligi"],
      amaclar: ["saglik_urun", "bilimsel_arastirma", "yeni_urun"],
      isbirligi: ["bireysel", "universite_ici"],
      maxButceTL: 400000, butceMetin: "400.000 TL (%100 Hibe)",
      maxSureAy: 12, sureMetin: "12 Ay", donemler: ["q2", "q3"], basvuruDonemi: "Yılda 1 Kez (Haziran – Temmuz)",
      portal: "tbys",
      ozelNot: "Halen mecburi hizmette bulunan uzman hekimler için özel olarak açılır.",
      anahtarKelimeler: ["tüseb", "a4-um", "mecburi hizmet", "devlet hizmeti", "uzman hekim", "sağlık"],
      resmiLink: "https://files.tuseb.gov.tr/tuseb/files/tbys/a4-um-uzman-(mecburi-hizmet).pdf"
    },
    {
      id: "tuseb-b", kategori: "D", kurum: "TÜSEB", kod: "B Grubu (B1–B4)",
      ad: "TÜSEB B Grubu — Sağlık Ürün ve Prototip Odaklı Ar-Ge / Ür-Ge Desteği",
      ozet: "Üreten Sağlık vizyonuyla bilimsel bilginin yerli ve yenilikçi sağlık ürünlerine/prototiplerine dönüştürülmesini destekler.",
      kimler: ["akademisyen", "tip_uzmani", "arastirmaci", "hastane", "kamu_kurumu"], doktoraGerekli: true,
      sadeceSaglik: true, sadeceKamuArastirma: true,
      alanlar: ["tip_saglik", "dis_hekimligi", "muhendislik", "yazilim_bilisim", "yapay_zeka_veri"],
      amaclar: ["saglik_urun", "yeni_urun", "yapay_zeka", "dijital_donusum"],
      isbirligi: ["bireysel", "universite_ici", "universite_sanayi"],
      maxButceTL: 5000000, butceMetin: "B1: 2M TL | B2: 3M TL | B3: 4M TL | B4: 5M TL (PTİ dahil)",
      maxSureAy: 24, sureMetin: "24 Ay", donemler: ["q1", "q3", "q4"], basvuruDonemi: "Yılda 2 Kez (Şubat – Mart ve Eylül – Ekim)",
      portal: "tbys",
      ozelNot: "Prototip veya somut sağlık ürünü geliştirmeye odaklanır; üniversite, araştırma hastanesi ve kamu personeli başvurabilir.",
      anahtarKelimeler: ["tüseb", "b1", "b2", "b3", "b4", "prototip", "medikal", "cihaz", "üreten sağlık"],
      resmiLink: "https://files.tuseb.gov.tr/tuseb/files/tbys/2026-b1.pdf"
    },
    {
      id: "tuseb-c", kategori: "D", kurum: "TÜSEB", kod: "C Grubu (C4–C6)",
      ad: "TÜSEB C Grubu — Özel Sektör ve Akademiye İleri Düzey Sağlık Ar-Ge (THS 3+)",
      ozet: "Teknoloji Hazırlık Seviyesi (THS) 3 ve üzerindeki stratejik sağlık teknolojileri, sensör, tanı kiti ve MDR/IVDR tıbbi cihaz geliştirme projelerini destekler.",
      kimler: ["akademisyen", "tip_uzmani", "arastirmaci", "sanayici", "girisimci", "hastane", "kamu_kurumu"],
      sadeceSaglik: true, ozelArgeUygun: true, sirketGerekli: true,
      alanlar: ["tip_saglik", "dis_hekimligi", "muhendislik", "yazilim_bilisim", "yapay_zeka_veri"],
      amaclar: ["saglik_urun", "yeni_urun", "surec_iyilestirme", "yapay_zeka"],
      isbirligi: ["universite_sanayi", "universite_ici", "bireysel"],
      maxButceTL: 60000000, butceMetin: "C4: 20M TL | C5: 40M TL | C6: 60M TL (PTİ dahil)",
      maxSureAy: 24, sureMetin: "24 Ay", basvuruDonemi: "Yılda 4 Kez (Mart, Mayıs, Eylül, Kasım)",
      portal: "tbys", ttoBirimi: "usi",
      ozelNot: "Üniversite/hastaneler, kamu kurumları, KOBİ’ler ile Teknokent/TGB ve Kuluçka firmaları yürütücü olarak başvurabilir.",
      anahtarKelimeler: ["tüseb", "c4", "c5", "c6", "ths 3", "sağlık teknolojisi", "ilaç", "tıbbi cihaz", "mdr", "ivdr", "tanı kiti", "teknokent"],
      resmiLink: "https://files.tuseb.gov.tr/tuseb/files/tbys/2026-c4.pdf"
    },
    {
      id: "tuseb-d", kategori: "D", kurum: "TÜSEB", kod: "D Grubu",
      ad: "TÜSEB D Grubu — Stratejik Sağlık Teknolojileri Ar-Ge Desteği",
      ozet: "Sağlık teknolojilerinde yerlileşme, dışa bağımlılığı azaltma ve yüksek katma değerli stratejik sağlık ürünlerinin ticarileşmesini destekler.",
      kimler: ["akademisyen", "tip_uzmani", "arastirmaci", "sanayici", "girisimci", "hastane", "kamu_kurumu"],
      sadeceSaglik: true, ozelArgeUygun: true, sirketGerekli: true,
      alanlar: ["tip_saglik", "dis_hekimligi", "muhendislik"],
      amaclar: ["saglik_urun", "yeni_urun"],
      isbirligi: ["universite_sanayi", "firma_ortaklik", "bireysel"],
      maxButceTL: 200000000, butceMetin: "200.000.000 TL (PTİ ve Kurum dahil)",
      maxSureAy: 24, sureMetin: "24 Ay", basvuruDonemi: "Yılda 4 Kez (Mart, Mayıs, Eylül, Kasım)",
      portal: "tbys", ttoBirimi: "usi",
      ozelNot: "Büyük ölçekli stratejik sağlık sanayi-üniversite yerlileşme projeleri içindir; Teknokent/TGB ve KOBİ’ler başvurabilir.",
      anahtarKelimeler: ["tüseb", "d grubu", "stratejik sağlık", "yerlileşme", "tıbbi", "biyoteknoloji", "tanı kiti"],
      resmiLink: "https://files.tuseb.gov.tr/tuseb/files/tbys/2026-d.pdf"
    },
    /* ---------------- E. BİLİM VE TOPLUM DESTEKLERİ (6) ---------------- */
    {
      id: "tubitak-4001", kategori: "E", kurum: "TÜBİTAK", kod: "4001-A / B",
      ad: "Ulusal / Uluslararası Yarışma ve Etkinlik Katılım Desteği",
      ozet: "Öğrenci, mezun ve takımların geliştirdikleri projelerle yurt içi ve yurt dışı bilimsel/teknolojik yarışma ve etkinliklere katılımını destekler.",
      kimler: ["ogrenci", "mezun_takim", "girisimci"],
      ogrenciDuzeyi: ["onlisans", "lisans", "yukseklisans", "doktora", "tipta_uzmanlik", "dis_uzmanlik"],
      amaclar: ["yarisma_katilim", "bildiri_katilim"],
      isbirligi: ["bireysel", "universite_ici", "uluslararasi_ikili"],
      maxButceTL: 245000, butceMetin: "4001-A Ulusal: 100.000 TL | 4001-B Uluslararası: 245.000 TL (%100 Hibe)",
      maxSureAy: 12, sureMetin: "12 Ay", basvuruDonemi: "Yılda en az 1 çağrı",
      portal: "bilto",
      ozelNot: "TÜBİTAK–THY iş birliğiyle belirli kota dâhilinde yurt içi gidiş-dönüş uçak biletleri üst limit dışında ayrıca karşılanır.",
      anahtarKelimeler: ["4001", "yarışma", "takım", "uçak bileti", "öğrenci", "mezun", "uluslararası yarışma"],
      resmiLink: "https://tubitak.gov.tr/tr/destekler/bilim-toplum/ulusal-destek-programlari/4001-ulusal-ve-uluslararasi-yarismaetkinlik-katilim-destegi"
    },
    {
      id: "tubitak-4004", kategori: "E", kurum: "TÜBİTAK", kod: "4004",
      ad: "Doğa Eğitimi ve Bilim Okulları Destekleme Programı",
      ozet: "Bilginin toplumla buluşturulması, görselleştirilmesi ve etkileşimli doğa/bilim okulu uygulamalarıyla merak ve sorgulama kültürünün artırılmasını destekler.",
      kimler: ["akademisyen", "kamu_kurumu", "belediye_bilim"], ylGerekli: true,
      amaclar: ["bilim_senligi_okul", "egitim_duzenleme", "yesil_donusum"],
      isbirligi: ["universite_ici", "kamu_belediye_paydas", "bireysel"],
      maxButceTL: 545000, butceMetin: "545.000 TL (2026 güncel çağrı limiti — PTİ hariç)",
      maxSureAy: 9, sureMetin: "9 Ay (Konaklamalı max 7 gün)", donemler: ["q1", "q4"], basvuruDonemi: "Yılda en az 1 çağrı",
      portal: "bilto",
      ozelNot: "En az tezli/tezsiz yüksek lisans dereceli üniversite, kamu, belediye veya bilim merkezi tam zamanlı personeli başvurabilir.",
      anahtarKelimeler: ["4004", "doğa eğitimi", "bilim okulu", "bilim toplum", "ekoloji", "atölye", "eğitim"],
      resmiLink: "https://tubitak.gov.tr/tr/destekler/bilim-toplum/ulusal-destek-programlari/4004-doga-egitimi-ve-bilim-okullari-destekleme-programi"
    },
    {
      id: "tubitak-4005", kategori: "E", kurum: "TÜBİTAK", kod: "4005",
      ad: "Yenilikçi Eğitim Uygulamaları Destekleme Programı",
      ozet: "Öğretmenler, öğretim elemanları, lisansüstü öğrenciler ve bilim merkezi çalışanlarına yenilikçi öğretim yöntemlerinin etkileşimli kazandırılmasını destekler.",
      kimler: ["akademisyen", "kamu_kurumu", "belediye_bilim"], ylGerekli: true,
      alanlar: ["egitim_bilimleri", "sosyal_bilimler", "yazilim_bilisim", "muhendislik", "fen_bilimleri"],
      amaclar: ["bilim_senligi_okul", "egitim_duzenleme", "dijital_donusum"],
      isbirligi: ["universite_ici", "kamu_belediye_paydas", "bireysel"],
      maxButceTL: 545000, butceMetin: "545.000 TL (2026 güncel çağrı limiti — PTİ hariç)",
      maxSureAy: 9, sureMetin: "9 Ay (Konaklamalı max 7 gün)", donemler: ["q1", "q4"], basvuruDonemi: "Yılda en az 1 çağrı",
      portal: "bilto",
      ozelNot: "En az yüksek lisans dereceli üniversite, kamu veya belediye tam zamanlı personeli başvurabilir.",
      anahtarKelimeler: ["4005", "yenilikçi eğitim", "öğretmen", "pedagoji", "eğitim teknolojisi", "atölye"],
      resmiLink: "https://tubitak.gov.tr/tr/destekler/bilim-toplum/ulusal-destek-programlari/4005-yenilikci-egitim-uygulamalari-destekleme-programi"
    },
    {
      id: "tubitak-4007", kategori: "E", kurum: "TÜBİTAK", kod: "4007",
      ad: "Bilim Şenlikleri Destekleme Programı",
      ozet: "Her yaştan katılımcıya bilimsel ve teknolojik bilgiyi ulaştıran geniş katılımlı bilim şenlikleri ve bilim festivallerini destekler.",
      kimler: ["akademisyen", "kamu_kurumu", "belediye_bilim"],
      amaclar: ["bilim_senligi_okul", "etkinlik_duzenleme"],
      isbirligi: ["kamu_belediye_paydas", "universite_ici"],
      maxButceTL: 1500000, butceMetin: "450.000 TL (Bilim Şenliği) | 1.500.000 TL (Bilim Festivali) — PTİ hariç",
      maxSureAy: 7, sureMetin: "7 Ay", donemler: ["q1"], basvuruDonemi: "Yılda 1 Kez (Şubat – Mart)",
      portal: "bilto",
      ozelNot: "Lisans+ tam zamanlı personel başvurabilir. MEM, Üniversite, Belediye, TSO, Teknopark, Müze vb. kurumlardan en az 2 paydaş zorunludur.",
      anahtarKelimeler: ["4007", "bilim şenliği", "festival", "belediye", "halk", "etkinlik"],
      resmiLink: "https://tubitak.gov.tr/tr/destekler/bilim-toplum/ulusal-destek-programlari/4007-bilim-senlikleri-destekleme-programi"
    },
    {
      id: "tubitak-4008", kategori: "E", kurum: "TÜBİTAK", kod: "4008",
      ad: "Özel Gereksinimli Bireylere Yönelik Kapsayıcı Toplum Uygulamaları",
      ozet: "Özel gereksinimli bireylerin ve onlara hizmet veren kişilerin bilimsel uygulamalarla eğitim ve bağımsız yaşam becerilerini güçlendirmeyi destekler.",
      kimler: ["akademisyen", "kamu_kurumu", "belediye_bilim"], ylGerekli: true,
      alanlar: ["egitim_bilimleri", "sosyal_bilimler", "tip_saglik", "yazilim_bilisim"],
      amaclar: ["bilim_senligi_okul", "egitim_duzenleme"],
      isbirligi: ["universite_ici", "kamu_belediye_paydas", "bireysel"],
      maxButceTL: 425000, butceMetin: "425.000 TL (PTİ hariç — güncel çağrı metnine göre)",
      maxSureAy: 9, sureMetin: "9 Ay (Konaklamalı max 7 gün)", donemler: ["q4", "q1"], basvuruDonemi: "Yılda 1 Kez (Aralık – Ocak)",
      portal: "bilto",
      ozelNot: "Otizm, öğrenme güçlüğü, görme/işitme/fiziksel yetersizlik vb. kapsayıcı toplum projelerine özeldir. En az YL derecesi gerekir.",
      anahtarKelimeler: ["4008", "özel gereksinim", "engelli", "otizm", "kapsayıcı toplum", "erişilebilirlik"],
      resmiLink: "https://tubitak.gov.tr/tr/destekler/bilim-toplum/ulusal-destek-programlari/4008-ozel-gereksinimli-bireylere-yonelik-kapsayici-toplum-uygulamalari-destekleme-programi"
    },
    {
      id: "tubitak-4009", kategori: "E", kurum: "TÜBİTAK", kod: "4009",
      ad: "Köy Okullarına Yönelik Destek Programı",
      ozet: "Köy okullarındaki öğrenciler ve köy halkına yönelik bilim, teknoloji farkındalığı ve etkileşimli eğitim etkinliklerini destekler.",
      kimler: ["akademisyen", "kamu_kurumu", "belediye_bilim"],
      amaclar: ["bilim_senligi_okul", "egitim_duzenleme"],
      isbirligi: ["universite_ici", "kamu_belediye_paydas", "bireysel"],
      maxButceTL: 150000, butceMetin: "150.000 TL (PTİ hariç, KDV dâhil)",
      maxSureAy: 8, sureMetin: "8 Ay (Etkinlik max 3 gün)", donemler: ["q1"], basvuruDonemi: "Yılda 1 Kez (Şubat – Mart)",
      portal: "bilto",
      ozelNot: "Lisans ve üzeri dereceli üniversite, kamu, belediye veya bilim merkezi tam zamanlı personeli başvurabilir.",
      anahtarKelimeler: ["4009", "köy okulu", "kırsal", "çocuk", "bilim okuryazarlığı"],
      resmiLink: "https://tubitak.gov.tr/tr/destekler/bilim-toplum/ulusal-destek-programlari/4009-koy-okullarina-yonelik-destek-programi"
    },
    /* ---------------- F. ETKİNLİK VE EĞİTİM — BİDEB (7) ---------------- */
    {
      id: "tubitak-2223b", kategori: "F", kurum: "TÜBİTAK BİDEB", kod: "2223-B",
      ad: "Yurt İçi Bilimsel Etkinlik Düzenleme Desteği",
      ozet: "Yurt içinde düzenlenen kongre, konferans, sempozyum, kolokyum ve çalıştay türü bilimsel etkinliklerin organizasyon ve konuşmacı giderlerini destekler.",
      kimler: ["akademisyen", "tip_uzmani", "arastirmaci", "hastane", "kamu_kurumu"], doktoraGerekli: true,
      amaclar: ["etkinlik_duzenleme"],
      isbirligi: ["universite_ici", "bireysel", "kamu_belediye_paydas"],
      maxButceTL: 150000, butceMetin: "150.000 TL (%100 Hibe)",
      maxSureAy: 1, sureMetin: "Etkinlik süresi ile sınırlı", donemler: ["q1", "q2", "q4"], basvuruDonemi: "Yılda 3 Kez (Şubat, Haziran, Ekim)",
      portal: "tybs",
      ozelNot: "Düzenleme kurulunda yer alan en az doktoralı etkinlik yürütücüsü başvurur.",
      anahtarKelimeler: ["2223-b", "kongre", "sempozyum", "konferans", "çalıştay", "etkinlik düzenleme"],
      resmiLink: "https://tubitak.gov.tr/tr/destekler/bilimsel-etkinlik/etkinlik-duzenleme-destekleri/2223-b-yurt-ici-bilimsel-etkinlik-duzenleme-destegi"
    },
    {
      id: "tubitak-2223c", kategori: "F", kurum: "TÜBİTAK BİDEB", kod: "2223-C",
      ad: "Çok Katılımlı Uluslararası Etkinlik Düzenleme Desteği",
      ozet: "Daha önce farklı ülkelerde düzenlenmiş çok katılımlı uluslararası bilimsel etkinliklerin Türkiye’de düzenlenmesini destekler.",
      kimler: ["akademisyen", "tip_uzmani", "arastirmaci", "hastane", "kamu_kurumu"], doktoraGerekli: true,
      amaclar: ["etkinlik_duzenleme", "uluslararasi_konsorsiyum"],
      isbirligi: ["uluslararasi_konsorsiyum", "uluslararasi_ikili", "universite_ici"],
      maxButceTL: 475000, butceMetin: "475.000 TL (%100 Hibe)",
      maxSureAy: 1, sureMetin: "Etkinlik süresi ile sınırlı", donemler: ["q1", "q2", "q4"], basvuruDonemi: "Yılda 3 Kez (Şubat, Haziran, Ekim)",
      portal: "tybs",
      ozelNot: "Davetli konuşmacı yol/konaklama/iaşe, organizasyon, yardımcı personel ve koordinasyon ücretini kapsar.",
      anahtarKelimeler: ["2223-c", "uluslararası kongre", "sempozyum", "konferans", "çok katılımlı"],
      resmiLink: "https://tubitak.gov.tr/tr/destekler/bilimsel-etkinlik/etkinlik-duzenleme-destekleri/2223-c-cok-katilimli-uluslararasi-etkinlik-duzenleme-destegi"
    },
    {
      id: "tubitak-2223d", kategori: "F", kurum: "TÜBİTAK BİDEB", kod: "2223-D",
      ad: "İkili İş Birliği Anlaşmaları Çerçevesinde Etkinlik Düzenleme",
      ozet: "TÜBİTAK ikili iş birliği anlaşmaları kapsamındaki ülkelerden bilim insanlarıyla Türkiye’de düzenlenecek çalıştay/sempozyum/panelleri destekler.",
      kimler: ["akademisyen", "tip_uzmani", "arastirmaci", "hastane", "kamu_kurumu"], doktoraGerekli: true,
      amaclar: ["etkinlik_duzenleme", "uluslararasi_konsorsiyum"],
      isbirligi: ["uluslararasi_ikili", "universite_ici"],
      maxButceTL: 195000, butceMetin: "195.000 TL (%100 Hibe)",
      maxSureAy: 1, sureMetin: "Etkinlik süresi ile sınırlı", donemler: ["q1", "q2", "q4"], basvuruDonemi: "Yılda 3 Kez (Şubat, Haziran, Ekim)",
      portal: "tybs",
      ozelNot: "İkili iş birliği anlaşmalı ülke ortaklarıyla yapılan bilimsel etkinlikler için doktoralı yürütücü başvurur.",
      anahtarKelimeler: ["2223-d", "ikili işbirliği", "çalıştay", "panel", "seminer"],
      resmiLink: "https://tubitak.gov.tr/tr/destekler/bilimsel-etkinlik/etkinlik-duzenleme-destekleri/2223-d-ikili-isbirligi-anlasmalari-cercevesinde-etkinlik-duzenleme-destegi"
    },
    {
      id: "tubitak-2224a", kategori: "F", kurum: "TÜBİTAK BİDEB", kod: "2224-A",
      ad: "Yurt Dışı Bilimsel Etkinliklere Katılımı Destekleme Programı",
      ozet: "Araştırmacı ve öğrencilerin yurt dışında düzenlenen (çevrim içi dâhil) bilimsel etkinliklerde özgün bildiri sunmaları için yol, konaklama ve katılım desteği sağlar.",
      kimler: ["akademisyen", "tip_uzmani", "arastirmaci", "ogrenci", "mezun_takim"],
      ogrenciDuzeyi: ["onlisans", "lisans", "yukseklisans", "doktora", "tipta_uzmanlik", "dis_uzmanlik"],
      yabanciDilGerekli: true,
      amaclar: ["bildiri_katilim", "uluslararasi_konsorsiyum"],
      isbirligi: ["bireysel", "universite_ici"],
      maxButceTL: 75000, butceMetin: "1.200 – 2.000 $ (Ülkeye göre değişir, %100 Hibe)",
      maxSureAy: 1, sureMetin: "Etkinlik süresi ile sınırlı", donemler: ["q1", "q2", "q4"], basvuruDonemi: "Yılda 3 Kez (Şubat, Haziran, Ekim)",
      portal: "tybs",
      ozelNot: "En az ön lisans öğrenimi görüyor/görmüş olmak, yayın ve yabancı dil şartlarını sağlamak gerekir.",
      anahtarKelimeler: ["2224-a", "yurt dışı", "bildiri", "konferans katılım", "seyahat", "sunum"],
      resmiLink: "https://tubitak.gov.tr/tr/destekler/bilimsel-etkinlik/etkinliklere-katilma-destekleri/2224-yurt-disi-bilimsel-etkinliklere-katilimi-destekleme-programi"
    },
    {
      id: "tubitak-2224b", kategori: "F", kurum: "TÜBİTAK BİDEB", kod: "2224-B",
      ad: "Yurt İçi Bilimsel Etkinliklere Katılımı Destekleme Programı",
      ozet: "Araştırmacı ve öğrencilerin yurt içinde düzenlenen (çevrim içi dâhil) bilimsel etkinliklerde bildiri sunumu için yol, konaklama ve katılım desteği verir.",
      kimler: ["akademisyen", "tip_uzmani", "arastirmaci", "ogrenci", "mezun_takim"],
      ogrenciDuzeyi: ["onlisans", "lisans", "yukseklisans", "doktora", "tipta_uzmanlik", "dis_uzmanlik"],
      amaclar: ["bildiri_katilim"],
      isbirligi: ["bireysel", "universite_ici"],
      maxButceTL: 10000, butceMetin: "10.000 TL (%100 Hibe)",
      maxSureAy: 1, sureMetin: "Etkinlik süresi ile sınırlı", donemler: ["q1", "q2", "q4"], basvuruDonemi: "Yılda 3 Kez (Şubat, Haziran, Ekim)",
      portal: "tybs",
      ozelNot: "En az ön lisans öğrenimi görüyor/görmüş olmak ve yayın şartını sağlamak gerekir.",
      anahtarKelimeler: ["2224-b", "yurt içi", "bildiri", "sempozyum katılım", "konaklama", "sunum"],
      resmiLink: "https://tubitak.gov.tr/tr/destekler/bilimsel-etkinlik/etkinliklere-katilma-destekleri/2224-b-yurt-ici-bilimsel-etkinliklere-katilimi-destekleme-programi"
    },
    {
      id: "tubitak-2237a", kategori: "F", kurum: "TÜBİTAK BİDEB", kod: "2237-A",
      ad: "Bilimsel Eğitim Etkinlikleri Desteği",
      ozet: "Bilim ve teknoloji alanlarında yüz yüze veya çevrim içi bilimsel eğitim etkinliklerinin düzenlenmesini destekler.",
      kimler: ["akademisyen", "tip_uzmani", "arastirmaci", "hastane", "kamu_kurumu"], doktoraGerekli: true,
      amaclar: ["egitim_duzenleme", "bilim_senligi_okul"],
      isbirligi: ["universite_ici", "bireysel", "kamu_belediye_paydas"],
      maxButceTL: 250000, butceMetin: "250.000 TL (%100 Hibe)",
      maxSureAy: 1, sureMetin: "Etkinlik süresi en fazla 7 gün", donemler: ["q1", "q3"], basvuruDonemi: "Yılda 2 Kez (Ocak – Temmuz)",
      portal: "tybs",
      ozelNot: "En az doktora eğitimini tamamlamış ve düzenleme kurulunda yer alan yürütücü başvurur.",
      anahtarKelimeler: ["2237-a", "bilimsel eğitim", "kurs", "çevrimiçi eğitim", "ders", "atölye"],
      resmiLink: "https://tubitak.gov.tr/tr/destekler/bilimsel-etkinlik/etkinlik-duzenleme-destekleri/2237-bilimsel-egitim-etkinlikleri-destegi"
    },
    {
      id: "tubitak-2237b", kategori: "F", kurum: "TÜBİTAK BİDEB", kod: "2237-B",
      ad: "Proje Eğitimi Etkinliklerini Destekleme Programı",
      ozet: "Doktora yeterliliğini almış öğrenciler ile doktoralı araştırmacılara yönelik teorik ve uygulamalı proje yazma eğitimlerini destekler.",
      kimler: ["akademisyen", "tip_uzmani", "arastirmaci"], doktoraGerekli: true, ardebTecrubeGerekli: true,
      amaclar: ["egitim_duzenleme"],
      isbirligi: ["universite_ici", "bireysel"],
      maxButceTL: 195000, butceMetin: "195.000 TL (%100 Hibe)",
      maxSureAy: 1, sureMetin: "Etkinlik süresi en fazla 7 gün", donemler: ["q1", "q3"], basvuruDonemi: "Yılda 2 Kez (Ocak – Temmuz)",
      portal: "tybs",
      ozelNot: "Yürütücünün doktoralı olması VE daha önce en az bir TÜBİTAK ARDEB/uluslararası (COST/AB) projede yürütücülük veya alt yürütücülük yapmış olması zorunludur.",
      anahtarKelimeler: ["2237-b", "proje yazma eğitimi", "proje eğitimi", "ardeb", "eğitim"],
      resmiLink: "https://tubitak.gov.tr/tr/destekler/bilimsel-etkinlik/etkinlik-duzenleme-destekleri/2237-b-proje-egitimi-etkinliklerini-destekleme-programi"
    },
    /* ---------------- G. ULUSLARARASI, AB & BÖLGESEL (8) ---------------- */
    {
      id: "ab-ufuk-avrupa", kategori: "G", kurum: "Avrupa Birliği", kod: "Ufuk Avrupa",
      ad: "Ufuk Avrupa (Horizon Europe) Araştırma ve Yenilik Programı",
      ozet: "Avrupa Birliği’nin bilimsel mükemmeliyet, küresel sorunlar ve uluslararası konsorsiyum iş birliklerini destekleyen ana çerçeve programıdır.",
      kimler: ["akademisyen", "tip_uzmani", "arastirmaci", "sanayici", "girisimci", "kamu_kurumu", "belediye_bilim", "hastane", "stk_oda"],
      ozelArgeUygun: true, ustLimitsiz: true, uluslararasiKonsorsiyum: true,
      amaclar: ["uluslararasi_konsorsiyum", "bilimsel_arastirma", "yeni_urun", "yapay_zeka", "dijital_donusum", "yesil_donusum", "saglik_urun"],
      isbirligi: ["uluslararasi_konsorsiyum", "universite_sanayi"],
      butceMetin: "Çağrı bazlı çok milyon Avro (%70 – %100 Hibe)",
      maxSureAy: 48, sureMetin: "Genellikle 24 – 48 Ay", basvuruDonemi: "Avrupa Komisyonu yıllık çalışma programlarına göre",
      portal: "eu",
      ozelNot: "Tek başına başvurulamaz; genellikle en az 3 farklı ülkeden 3 bağımsız kuruluşun oluşturduğu uluslararası konsorsiyum gerekir.",
      anahtarKelimeler: ["ufuk avrupa", "horizon", "avrupa birliği", "ab", "konsorsiyum", "yeşil mutabakat", "iklim", "uluslararası"],
      resmiLink: "https://ufukavrupa.org.tr/tr"
    },
    {
      id: "tubitak-1709", kategori: "G", kurum: "TÜBİTAK / EUREKA", kod: "1709 (Eurostars) / 1719 (EUREKA)",
      ad: "EUREKA–EUROSTARS-3 Uluslararası Ortaklı Ar-Ge Programı",
      ozet: "En az bir Türk ve bir Eurostars üye ülkesi ortağının katılımıyla pazara yönelik yenilikçi ürün, süreç ve hizmet geliştiren uluslararası Ar-Ge projelerini destekler.",
      kimler: ["sanayici", "akademisyen", "arastirmaci", "girisimci", "kamu_kurumu", "stk_oda"],
      ozelArgeUygun: true, uluslararasiKonsorsiyum: true,
      alanlar: ["muhendislik", "yazilim_bilisim", "yapay_zeka_veri", "tip_saglik", "tarim_gida", "cevre_iklim", "havacilik_savunma"],
      amaclar: ["uluslararasi_konsorsiyum", "yeni_urun", "surec_iyilestirme", "yapay_zeka", "yesil_donusum", "saglik_urun"],
      isbirligi: ["uluslararasi_ikili", "uluslararasi_konsorsiyum", "universite_sanayi"],
      maxButceTL: 36000000, butceMetin: "Tek Türk ortak: 600.000 € | Çoklu Türk ortak: 850.000 € (KOBİ %75 Hibe)", destekTuru: "kismi_hibe",
      maxSureAy: 36, sureMetin: "36 Ay", donemler: ["q1", "q3"], basvuruDonemi: "Yılda 2 Kez (Mart ve Eylül Eurostars-3 çağrıları)",
      portal: "eteydeb", ttoBirimi: "usi",
      ozelNot: "Proje koordinatörünün Ar-Ge yapan bir KOBİ olması ve en az bir Eurostars üyesi yabancı ortak zorunludur (üniversite/araştırma merkezi bütçe tavanı 300.000 €).",
      anahtarKelimeler: ["1709", "1719", "eurostars", "eureka", "avrupa", "uluslararası kobi", "ihracat"],
      resmiLink: "https://tubitak.gov.tr/tr/destekler/sanayi/uluslararasi-ortakli-destek-programlari/1709-eureka-eurostars"
    },
    {
      id: "ab-cost", kategori: "G", kurum: "COST (AB)", kod: "COST Aksiyonları",
      ad: "COST — Bilim ve Teknolojide Avrupa İş Birliği Aksiyonları",
      ozet: "Araştırmacılar arasında uluslararası bilimsel ağlar kurarak toplantı, çalıştay, kısa süreli bilimsel ziyaret (STSM) ve ağ faaliyetlerini hibe ile destekler.",
      kimler: ["akademisyen", "tip_uzmani", "arastirmaci", "sanayici", "kamu_kurumu", "hastane", "stk_oda", "girisimci"],
      ozelArgeUygun: true, uluslararasiKonsorsiyum: true,
      amaclar: ["uluslararasi_konsorsiyum", "etkinlik_duzenleme", "bilimsel_arastirma"],
      isbirligi: ["uluslararasi_konsorsiyum", "uluslararasi_ikili"],
      butceMetin: "Araştırma bütçesi değil; toplantı, çalıştay ve ziyaret (STSM) hibesi",
      maxSureAy: 48, sureMetin: "Maksimum 48 Ay", donemler: ["q2", "q4"], basvuruDonemi: "Yıllık COST Aksiyon çağrısı & mevcut aksiyonlara sürekli katılım",
      basvuruPortali: "https://e-services.cost.eu/",
      ozelNot: "COST aksiyonlarına çalışma grubu (WG) üyesi olarak katılabilir veya TÜBİTAK 2515 ile aksiyon kapsamlı Ar-Ge desteği alabilirsiniz.",
      anahtarKelimeler: ["cost", "ağ", "network", "çalıştay", "bilimsel ziyaret", "stsm", "avrupa", "uluslararası"],
      resmiLink: "https://www.cost.eu/"
    },
    {
      id: "tubitak-25xx", kategori: "G", kurum: "TÜBİTAK UİDB", kod: "25xx İkili İş Birliği",
      ad: "TÜBİTAK İkili İş Birliği Proje Destek Programları (2509–2568)",
      ozet: "Fransa, Çin, Azerbaycan, Moldova, Slovakya, Malezya, Malta vb. anlaşmalı ülke kurumlarıyla ortak bilimsel araştırma ve hareketlilik projelerini destekler.",
      kimler: ["akademisyen", "tip_uzmani", "arastirmaci", "sanayici", "kamu_kurumu"], doktoraGerekli: true,
      ozelArgeUygun: true,
      amaclar: ["uluslararasi_konsorsiyum", "bilimsel_arastirma", "yeni_urun"],
      isbirligi: ["uluslararasi_ikili", "universite_sanayi"],
      maxButceTL: 2500000, butceMetin: "Ülke çağrısına göre (1.5M – 2.5M TL + yurt dışı ziyaret desteği)",
      maxSureAy: 36, sureMetin: "24 – 36 Ay", basvuruDonemi: "Ülke bazlı açılan ikili çağrı dönemleri (Süreli Çağrılar)",
      portal: "uidb",
      ozelNot: "2509 Fransa Bosphorus, 2517 Azerbaycan, 2530 Moldova, 2540 Slovakya, 2566/2568 Çin & Malta gibi eş zamanlı ikili çağrıları kapsar.",
      anahtarKelimeler: ["25xx", "2509", "2517", "2530", "2540", "2566", "2568", "ikili iş birliği", "yurt dışı", "uluslararası"],
      resmiLink: "https://tubitak.gov.tr/tr/destekler/uluslararasi-is-birlikleri/ikili-is-birligi-programlari"
    },
    {
      id: "ab-msca", kategori: "G", kurum: "Avrupa Birliği", kod: "MSCA",
      ad: "Marie Skłodowska-Curie Aksiyonları (Doktora Ağları, Postdoc & Staff Exchanges)",
      ozet: "Uluslararası ve sektörler arası araştırmacı hareketliliği, ortak doktora ağları (DN), doktora sonrası burslar (PF) ve personel değişimlerini (SE) %100 hibe ile destekler.",
      kimler: ["akademisyen", "tip_uzmani", "arastirmaci", "sanayici", "kamu_kurumu", "hastane", "stk_oda"],
      ozelArgeUygun: true, ustLimitsiz: true, uluslararasiKonsorsiyum: true,
      amaclar: ["lisansustu_burs", "uluslararasi_konsorsiyum", "bilimsel_arastirma"],
      isbirligi: ["uluslararasi_konsorsiyum", "uluslararasi_ikili", "universite_sanayi"],
      butceMetin: "Araştırmacı aylık yaşam/hareketlilik + araştırma gideri (%100 AB Hibesi)",
      maxSureAy: 48, sureMetin: "12 – 48 Ay", donemler: ["q3", "q4"], basvuruDonemi: "Yıllık AB MSCA çağrı takvimi (Eylül – Kasım)",
      portal: "eu",
      ozelNot: "Doktora sonrası burslar (MSCA-PF) bireysel araştırmacı + ev sahibi kurum ortaklığıyla; DN ve SE ise çok uluslu konsorsiyumla yürütülür.",
      anahtarKelimeler: ["msca", "marie curie", "postdoc", "doktora ağı", "staff exchange", "avrupa", "burs", "uluslararası"],
      resmiLink: "https://ufukavrupa.org.tr/tr/alanlar-kumeler/marie-sklodowska-curie-alani-tum-cagrilar"
    },
    {
      id: "ab-eic", kategori: "G", kurum: "Avrupa Birliği", kod: "EIC (Pathfinder / Transition / Accelerator)",
      ad: "Avrupa Yenilik Konseyi (EIC Pathfinder, Transition & Accelerator)",
      ozet: "Çığır açıcı derin teknoloji (deep-tech) araştırmalarının ticarileştirilmesini ve yüksek büyüme potansiyelli KOBİ/girişimlerin küresel ölçeklenmesini destekler.",
      kimler: ["sanayici", "girisimci", "akademisyen", "arastirmaci"], ozelArgeUygun: true, sirketGerekli: true,
      alanlar: ["yapay_zeka_veri", "yazilim_bilisim", "muhendislik", "tip_saglik", "cevre_iklim", "havacilik_savunma"],
      amaclar: ["yeni_urun", "uluslararasi_konsorsiyum", "yapay_zeka", "yesil_donusum", "saglik_urun"],
      isbirligi: ["bireysel", "uluslararasi_konsorsiyum", "universite_sanayi"],
      maxButceTL: 105000000, butceMetin: "Pathfinder/Transition: 2,5M–4M € (%100 Hibe) | Accelerator: 2,5M € (%70 Hibe) + 10M € Yatırım", destekTuru: "kismi_hibe",
      maxSureAy: 24, sureMetin: "24 Ay", surekliAcik: true, basvuruDonemi: "Sürekli açık kısa başvuru + dönemsel tam başvuru kesim tarihleri",
      portal: "eu", ttoBirimi: "girisim",
      ozelNot: "Accelerator için tek bir yenilikçi KOBİ/startup başvurabilir; Pathfinder/Transition üniversite-sanayi konsorsiyumlarına açıktır.",
      anahtarKelimeler: ["eic", "accelerator", "pre-accelerator", "deep tech", "derin teknoloji", "avrupa", "yatırım", "startup"],
      resmiLink: "https://ufukavrupa.org.tr/tr/alanlar-kumeler/avrupa-yenilik-konseyi-eic"
    },
    {
      id: "ab-dijital-avrupa", kategori: "G", kurum: "Avrupa Birliği", kod: "Dijital Avrupa",
      ad: "Dijital Avrupa Programı (Digital Europe Programme)",
      ozet: "Yapay zekâ, süper hesaplama (HPC), siber güvenlik, ileri dijital beceriler ve dijital inovasyon merkezlerinin (EDIH) yaygınlaştırılmasını destekler.",
      kimler: ["akademisyen", "arastirmaci", "sanayici", "kamu_kurumu", "belediye_bilim", "stk_oda"],
      ozelArgeUygun: true, ustLimitsiz: true, uluslararasiKonsorsiyum: true,
      alanlar: ["yapay_zeka_veri", "yazilim_bilisim", "muhendislik", "egitim_bilimleri", "tip_saglik"],
      amaclar: ["dijital_donusum", "yapay_zeka", "uluslararasi_konsorsiyum", "egitim_duzenleme"],
      isbirligi: ["uluslararasi_konsorsiyum", "kamu_belediye_paydas", "universite_sanayi"],
      butceMetin: "Çağrı bazlı çok milyon Avro (%50 – %75 AB Eş Finansmanı)", destekTuru: "kismi_hibe",
      maxSureAy: 36, sureMetin: "24 – 36 Ay", basvuruDonemi: "Avrupa Komisyonu Dijital Avrupa çalışma programına göre",
      portal: "eu",
      ozelNot: "Ar-Ge’den çok mevcut ileri dijital teknolojilerin kurulumu, siber güvenlik ve dijital yetkinlik kapasite inşasına odaklanır.",
      anahtarKelimeler: ["dijital avrupa", "digital europe", "siber güvenlik", "yapay zeka", "edih", "bulut", "ab"],
      resmiLink: "https://digital-strategy.ec.europa.eu/en/activities/digital-programme"
    },
    {
      id: "oka-destek", kategori: "G", kurum: "OKA", kod: "OKA Destekleri",
      ad: "Orta Karadeniz Kalkınma Ajansı — Fizibilite ve Teknik Destek Programları",
      ozet: "Samsun ve Orta Karadeniz (TR83) bölgesindeki kurum, üniversite ve işletmelerin yatırım fizibilite analizleri, eğitim, danışmanlık ve dijital/yeşil dönüşüm projelerini destekler.",
      kimler: ["akademisyen", "sanayici", "kamu_kurumu", "belediye_bilim", "stk_oda"],
      amaclar: ["fizibilite_danismanlik", "dijital_donusum", "yesil_donusum", "kapasite_yatirim"],
      isbirligi: ["kamu_belediye_paydas", "universite_sanayi", "universite_ici", "bireysel"],
      maxButceTL: 1000000, butceMetin: "Çağrı bazlı hibe / teknik destek limiti", destekTuru: "kismi_hibe",
      maxSureAy: 12, sureMetin: "6 – 12 Ay", donemler: ["q1", "q2", "q3"], basvuruDonemi: "Yıllık OKA çalışma programı ve çağrı dönemleri",
      basvuruPortali: "https://kaysuygulama.sanayi.gov.tr/", ttoBirimi: "usi",
      ozelNot: "Samsun, Amasya, Çorum ve Tokat (TR83) bölgesine özel yerel kalkınma ve fizibilite destek mekanizmasıdır.",
      anahtarKelimeler: ["oka", "fizibilite", "samsun", "orta karadeniz", "kalkınma ajansı", "turizm", "teknik destek"],
      resmiLink: "https://www.oka.org.tr"
    }
  ];

  /* ==========================================================================
     ETİKET SÖZLÜKLERİ, ADIM 2 SORU ŞEMASI & ADIM 3 HEDEF KÜMELERİ
     ========================================================================== */
  const ETIKET_PROFIL = {
    akademisyen: "Akademisyen",
    tip_uzmani: "Tıp / Diş Hekimliği Uzmanı",
    arastirmaci: "Araştırmacı (Enstitü / Ar-Ge)",
    ogrenci: "Öğrenci",
    girisimci: "Girişimci",
    mezun_takim: "Mezun / Yarışma Takımı",
    sanayici: "Sanayici / Özel Sektör",
    teknokent_firma: "Teknokent / Kuluçka Firması",
    kamu_kurumu: "Kamu Kurumu",
    belediye_bilim: "Belediye / Bilim Merkezi",
    hastane: "Eğitim ve Araştırma Hastanesi",
    stk_oda: "STK / Ticaret ve Sanayi Odası"
  };

  const ETIKET_DERECE = {
    doktora_7yil: "Doktora / Sanatta Yeterlik (İlk 7 yıl)",
    doktora_7ustu: "Doktora / Sanatta Yeterlik (7+ yıl)",
    doktora: "Doktora / Tıpta Uzmanlık",
    yuksek_lisans: "Yüksek Lisans",
    lisans: "Lisans",
    kurum_temsilcisi: "Kurum / Birim Yöneticisi (Akademik Ortakla)"
  };

  const ETIKET_ARASTIRMACI_KURUM = {
    kamu_enstitu: "Kamu Araştırma Enstitüsü",
    ozel_arge: "Özel Sektör Ar-Ge / Tasarım Merkezi",
    uni_merkez: "Üniversite Uygulama ve Araştırma Merkezi",
    vakif_enstitu: "Vakıf / Bağımsız Araştırma Enstitüsü"
  };

  const ETIKET_OGRENCI = {
    onlisans: "Ön Lisans",
    lisans: "Lisans",
    yukseklisans: "Yüksek Lisans",
    doktora: "Doktora",
    butunlesik_doktora: "Bütünleşik Doktora",
    tipta_uzmanlik: "Tıpta Uzmanlık (TUS)",
    dis_uzmanlik: "Diş Hekimliğinde Uzmanlık (DUS)",
    eczacilik_uzmanlik: "Eczacılıkta Uzmanlık (EUS)"
  };

  const ETIKET_SIRKET = {
    yok: "Şirket Yok (Fikir / MVP)",
    sahis_sirketi: "Şahıs İşletmesi (0–3 Yıl)",
    yeni_sirket: "Yeni Sermaye Şirketi — Ltd. / A.Ş. (0–3 Yıl)",
    yerlesik: "Yerleşik Sermaye Şirketi / KOBİ (3+ Yıl)"
  };

  const ETIKET_TAKIM = {
    yarisma_takimi: "TEKNOFEST / Ulusal Yarışma Takımı",
    uluslararasi_takim: "Uluslararası Yarışma Takımı",
    bireysel_mezun: "Bireysel Üniversite Mezunu",
    buluscu_ekip: "Buluşçu / Patent Ekibi"
  };

  const ETIKET_OLCEK = {
    mikro: "Mikro İşletme",
    kucuk_kobi: "Küçük Ölçekli KOBİ",
    orta_kobi: "Orta Ölçekli KOBİ",
    buyuk: "Büyük Ölçekli İşletme"
  };

  const ETIKET_YURTDISI = {
    yurtdisi_donus: "Yurt Dışından Türkiye’ye Dönüş",
    yurtdisi_gidis: "Yurt Dışına Araştırma / Dolaşım"
  };

  const ETIKET_KLINIK_ODAK = {
    temel_klinik: "Klinik Araştırma / Tanı / Tedavi",
    urun_cihaz_ilac: "Tıbbi Cihaz / İlaç / Biyoteknoloji",
    uluslararasi_hekim: "Yurt Dışı Klinik / Kongre"
  };

  const ETIKET_OGRENCI_DURUM = {
    lisans_1sinif: "1. Sınıf Lisans / Hazırlık",
    tez_asama: "Tez / Yeterlik Aşaması",
    calisiyor: "Sigortalı Çalışan Öğrenci"
  };

  const ETIKET_GIRISIM_OLGUNLUK = {
    fikir_prototip: "Fikir / Prototip (TRL 1–4)",
    mvp_ticarilesme: "Çalışan Ürün / Ölçeklenme (TRL 5–7)",
    kadin_genc_yesil: "Kadın / Genç Girişimci veya Temiz Teknoloji"
  };

  const ETIKET_FIRMA_ARGE = {
    ilk_arge: "İlk Ar-Ge Başvurusu (0–5 Proje)",
    arge_merkezi: "Onaylı Ar-Ge / Tasarım Merkezi",
    ihracat_yuksek_tek: "Yüksek Teknoloji / İhracat / EYDEP"
  };

  const ETIKET_SANAYI_EKSEN = {
    yesil_karbon: "Yeşil Dönüşüm / Karbon",
    dijital_yz: "Dijital Dönüşüm / Yapay Zekâ",
    ihracat_uluslararasi: "İhracat / Uluslararası Ortaklık"
  };

  const ETIKET_KURUMSAL_ROL = {
    yurutucu: "Proje Yürütücü Kurum",
    musteri_kamu: "Müşteri Kurum (1007 KAMAG)",
    paydas_ortak: "Paydaş / Konsorsiyum Ortağı"
  };

  const ETIKET_KURUMSAL_FAALIYET = {
    kamu_arge_saglik: "Kamu Ar-Ge / Klinik Altyapı",
    bilim_toplum: "Bilim ve Toplum (4004–4009)",
    bolgesel_etkinlik: "Bölgesel (TR83) / Proje Pazarı / AB"
  };

  const ETIKET_AMAC = {
    fark_etmez: "Fark etmez",
    bilimsel_arastirma: "Bilimsel Araştırma Projesi",
    lisansustu_burs: "Lisansüstü / Doktora Sonrası Burs",
    doktora_tezi: "Doktora / Lisansüstü Tez Projesi",
    stajyer_arastirmaci: "Yürüyen Projede Stajyer Araştırmacı",
    acil_veri: "Afet / Olay Sonrası Acil Veri Araştırması",
    saglik_urun: "Sağlık Teknolojisi / Klinik Ar-Ge",
    yeni_urun: "Yeni Ürün / Prototip Geliştirme",
    surec_iyilestirme: "Ürün / Süreç İyileştirme (Ür-Ge)",
    siparis_arge: "Siparişe Dayalı Ar-Ge",
    yapay_zeka: "Yapay Zekâ ve Veri Bilimi",
    dijital_donusum: "Yazılım ve Dijital Dönüşüm",
    yesil_donusum: "Yeşil Dönüşüm ve Enerji Verimliliği",
    sirket_kurma: "Yeni Teknoloji Şirketi Kurma",
    kapasite_yatirim: "Kapasite Büyütme / Ölçek Yatırımı",
    patent_tescil: "Patent / Fikri Mülkiyet Tescil Desteği",
    uluslararasi_konsorsiyum: "AB / Uluslararası Konsorsiyum veya Ağ",
    etkinlik_duzenleme: "Kongre / Sempozyum / Proje Pazarı Düzenleme",
    egitim_duzenleme: "Bilimsel / Proje Eğitimi Düzenleme",
    bildiri_katilim: "Kongrede Bildiri Sunumu",
    bilim_senligi_okul: "Bilim Şenliği / Doğa / Köy Okulu",
    yarisma_katilim: "Proje Yarışmasına Katılım",
    fizibilite_danismanlik: "Bölgesel Fizibilite / Teknik Destek"
  };

  const AMAC_KUMELERI = [
    { baslik: "Araştırma, Burs ve Sağlık", anahtarlar: ["bilimsel_arastirma", "lisansustu_burs", "doktora_tezi", "stajyer_arastirmaci", "acil_veri", "saglik_urun"] },
    { baslik: "Ürün, Sanayi, Patent ve Girişim", anahtarlar: ["yeni_urun", "surec_iyilestirme", "siparis_arge", "yapay_zeka", "dijital_donusum", "yesil_donusum", "sirket_kurma", "kapasite_yatirim", "patent_tescil"] },
    { baslik: "Uluslararası, Etkinlik, Toplum ve Bölgesel", anahtarlar: ["uluslararasi_konsorsiyum", "etkinlik_duzenleme", "egitim_duzenleme", "bildiri_katilim", "bilim_senligi_okul", "yarisma_katilim", "fizibilite_danismanlik"] }
  ];

  const ETIKET_ALAN = {
    fark_etmez: "Fark etmez",
    muhendislik: "Mühendislik",
    yazilim_bilisim: "Yazılım ve Bilişim",
    yapay_zeka_veri: "Yapay Zekâ ve Veri Bilimi",
    fen_bilimleri: "Temel Fen Bilimleri",
    sosyal_bilimler: "Sosyal ve Beşerî Bilimler",
    egitim_bilimleri: "Eğitim Bilimleri",
    hukuk_kamu_yonetimi: "Hukuk, Siyaset ve Kamu Yönetimi",
    sanat_iletisim_medya: "Güzel Sanatlar, İletişim ve Dijital Medya",
    mimarlik_tasarim: "Mimarlık, Şehir Planlama ve Endüstriyel Tasarım",
    tip_saglik: "Tıp ve Sağlık Bilimleri",
    dis_hekimligi: "Diş Hekimliği",
    eczacilik_biyoteknoloji: "Eczacılık, İlaç ve Biyoteknoloji",
    tarim_gida: "Tarım, Gıda ve Hayvancılık",
    cevre_iklim: "Çevre, İklim ve Enerji",
    havacilik_savunma: "Havacılık, Uzay ve Savunma",
    denizcilik_lojistik: "Denizcilik, Su Ürünleri, Ulaştırma ve Lojistik",
    turizm_hizmet: "Turizm ve Hizmet",
    finans_ekonomi: "Finans, İşletme ve Ekonomi"
  };

  const ETIKET_ISBIRLIGI = {
    fark_etmez: "Fark etmez",
    bireysel: "Bireysel / Tek Başvuru Sahibi",
    universite_ici: "Üniversite İçi Ekip / Akademik Danışmanla",
    cok_universiteli: "Birden Fazla Üniversite / Çok Merkezli Akademik Ekip",
    hastane_klinik_ortak: "Üniversite – Hastane / Klinik Araştırma Ortaklığı",
    universite_sanayi: "Üniversite – Sanayi Ortaklığı",
    firma_ortaklik: "Firmalar Arası Ortaklık (Müşteri + Tedarikçi)",
    kamu_belediye_paydas: "Kamu Kurumu / Belediye / Oda Paydaşlığı",
    uluslararasi_ikili: "Yurt Dışından 1 Ortakla İkili İş Birliği",
    uluslararasi_konsorsiyum: "En Az 3 Ülkeden Uluslararası Konsorsiyum (AB)"
  };

  const ETIKET_ZAMANLAMA = {
    fark_etmez: "Tüm Dönemler",
    surekli: "Sürekli Açık",
    q1: "1. Çeyrek (Ocak – Mart)",
    q2: "2. Çeyrek (Nisan – Haziran)",
    q3: "3. Çeyrek (Temmuz – Eylül)",
    q4: "4. Çeyrek (Ekim – Aralık)"
  };

  const ADIM_BASLIKLARI = {
    1: "Adım 1 / 4 · Profil Seçimi",
    2: "Adım 2 / 4 · Profile Özel Uygunluk",
    3: "Adım 3 / 4 · Hedef ve Alan",
    4: "Adım 4 / 4 · Bütçe ve Takvim"
  };

  /* Tek kaynaklı Adım 2 soru şeması (31 soru / 115 gerçek mevzuat temelli seçenek) */
  const ADIM2_GRUPLARI = {
    akademisyen: [
      {
        metin: "Akademik dereceniz nedir?", aria: "Akademik derece", hedef: "tto-akademik-derece", col: 2,
        uyari: "Lütfen akademik derecenizi seçiniz.",
        secenekler: [
          ["doktora_7yil", "Doktora / Sanatta Yeterlik — İlk 7 Yıl", "TÜBİTAK 3501 Kariyer ve 2218 Postdoc açılır"],
          ["doktora_7ustu", "Doktora / Sanatta Yeterlik — 7 Yıl Üzeri", "1001, 1003, 1004, 1007, 3005, 2219 ve AB"],
          ["yuksek_lisans", "Yüksek Lisans", "1005, 1505, 4004–4009 ve 1602 çağrıları"],
          ["lisans", "Lisans", "1005, 1503, 4007, 4009 ve 1602 çağrıları"]
        ]
      },
      {
        metin: "Daha önce TÜBİTAK ARDEB veya uluslararası (COST/AB) proje yürütücülüğünüz oldu mu?",
        aria: "ARDEB yürütücülük tecrübesi", hedef: "tto-ardeb-tecrube", col: 3,
        secenekler: [
          ["hayir", "Hayır / Henüz olmadı", "İlk yürütücülük için 3501, 1001, 1002 ve 1005"],
          ["arastirmaci", "Araştırmacı / Bursiyer Oldum", "Proje tecrübesi var; 2237-B için yürütücülük gerekir"],
          ["evet", "Evet, Yürütücü / Alt Yürütücü Oldum", "2237-B Proje Eğitimi yürütücülüğü açılır"]
        ]
      },
      {
        metin: "Yurt dışı bildiri (2224-A) veya yurt dışı burs (2219) için yabancı dil ve yayın durumunuz nedir?",
        aria: "Yabancı dil ve yayın şartı", hedef: "tto-yabanci-dil", col: 2,
        secenekler: [
          ["fark_etmez", "Fark etmez / Henüz ölçmedim", "Tüm ulusal ve uluslararası çağrılar listelenir"],
          ["yds_60", "YDS / YÖKDİL 60 – 64 (veya eşdeğeri)", "2224-A Yurt Dışı Bildiri barajını sağlar; 2219 için 65+ gerekir"],
          ["evet", "YDS / YÖKDİL 65+ ve Yayın Şartım Hazır", "2219 Yurt Dışı Burs, 2224-A ve AB çağrılarına tam hazır"],
          ["hayir", "Henüz Yabancı Dil Şartım Yok", "Ulusal çağrılar öne çıkar; yurt dışı burslarda uyarı gösterilir"]
        ]
      },
      {
        metin: "Yurt dışı araştırma deneyiminiz veya uluslararası hareketlilik hedefiniz nedir?",
        aria: "Yurt dışı hareketlilik durumu", hedef: "tto-yurtdisi-durum", col: 3,
        secenekler: [
          ["tr_mevcut", "Türkiye’de Görev Yapıyorum", "Standart ulusal ve uluslararası proje çağrıları"],
          ["yurtdisi_donus", "Yurt Dışından Türkiye’ye Döneceğim", "Son 3 yılda yurt dışı deneyimi: 2232 ve 2236-A önceliklenir"],
          ["yurtdisi_gidis", "Yurt Dışına Araştırmaya Gideceğim", "2219 Yurt Dışı Burs, MSCA ve 2224-A önceliklenir"]
        ]
      }
    ],
    tip_uzmani: [
      {
        metin: "Zorunlu devlet hizmeti (mecburi hizmet) ve kadro durumunuz nedir?", aria: "Mecburi hizmet durumu",
        hedef: "tto-mecburi-hizmet", col: 3, uyari: "Lütfen zorunlu devlet hizmeti / kadro durumunuzu seçiniz.",
        secenekler: [
          ["tamamladi", "Mecburi Hizmetimi Tamamladım", "TÜSEB A4-U (500K TL), A4-A, B, C, D ve TÜBİTAK"],
          ["mecburi", "Halen Mecburi Hizmetteyim", "TÜSEB A4-UM (400K TL) özel uzman hekim çağrısı açılır"],
          ["akademik_hekim", "Üniversite Kadrosunda Uzman / Öğretim Üyesiyim", "TÜSEB A4-U, A4-A, B, C, D, 1001 ve 1003 çağrıları"]
        ]
      },
      {
        metin: "Tıpta / Diş Hekimliğinde uzmanlık veya doktora mezuniyet süreniz nedir?",
        aria: "Uzmanlık kıdem süresi", hedef: "tto-tip-kidem", col: 3,
        secenekler: [
          ["fark_etmez", "Fark etmez", "Tüm klinik ve akademik çağrılar listelenir"],
          ["ilk_7yil", "Son 7 Yıl İçinde Uzman / Doktoralı Oldum", "TÜBİTAK 2218 Postdoc şartını tam sağlar"],
          ["7yil_ustu", "7 Yıldan Uzun Süredir Uzmanım", "1001, 1003, TÜSEB B/C/D öne çıkar (2218 elenir)"]
        ]
      },
      {
        metin: "Çalışmanızın klinik veya geliştirme odağı nedir?", aria: "Klinik çalışma odağı",
        hedef: "tto-klinik-odak", col: 2,
        secenekler: [
          ["fark_etmez", "Fark etmez / Genel Sağlık Araştırması", "Tüm TÜSEB ve TÜBİTAK sağlık çağrıları"],
          ["temel_klinik", "Klinik Araştırma / Tanı / Tedavi Protokolü", "TÜSEB A4-U/UM, A4-A, B Grubu ve 1001 önceliklenir"],
          ["urun_cihaz_ilac", "Tıbbi Cihaz, Biyoteknoloji, İlaç veya Aşı", "TÜSEB C (20–60M TL) ve D (200M TL) önceliklenir"],
          ["uluslararasi_hekim", "Yurt Dışı Klinik Araştırma / Kongre", "2219, 2224-A, Ufuk Avrupa Sağlık ve MSCA önceliklenir"]
        ]
      },
      {
        metin: "Daha önce ARDEB veya uluslararası proje yürütücülüğünüz oldu mu?",
        aria: "ARDEB tecrübesi", hedef: "tto-tip-ardeb", col: 3,
        secenekler: [
          ["hayir", "Hayır / İlk Yürütücülüğüm Olacak"],
          ["arastirmaci", "Araştırmacı Olarak Projede Yer Aldım"],
          ["evet", "Evet, Yürütücü Oldum (2237-B Açılır)"]
        ]
      }
    ],
    arastirmaci: [
      {
        metin: "Eğitim dereceniz nedir?", aria: "Araştırmacı derecesi", hedef: "tto-arastirmaci-derece", col: 2,
        uyari: "Lütfen eğitim derecenizi seçiniz.",
        secenekler: [
          ["doktora_7yil", "Doktora / Sanatta Yeterlik — İlk 7 Yıl", "3501 Kariyer, 2218 Postdoc ve tüm Ar-Ge çağrıları"],
          ["doktora_7ustu", "Doktora / Sanatta Yeterlik — 7 Yıl Üzeri", "1001, 1003, 1004, 1007, 1071, 2219 ve AB"],
          ["yuksek_lisans", "Yüksek Lisans", "1005, 1505, 1602, TEYDEB ve uluslararası ortaklık"],
          ["lisans", "Lisans", "1005, 1505, 1602 ve sanayi Ar-Ge projeleri"]
        ]
      },
      {
        metin: "Çalıştığınız araştırma yapısı hangisidir?", aria: "Araştırmacı kurumu",
        hedef: "tto-arastirmaci-kurum", col: 2,
        secenekler: [
          ["kamu_enstitu", "Kamu Araştırma Enstitüsü / Merkezi", "TÜBİTAK MAM/BİLGEM, TAGEM — ARDEB, 1007, TÜSEB"],
          ["ozel_arge", "Bakanlık Onaylı Özel Ar-Ge / Tasarım Merkezi", "TEYDEB, 1501, 1505, 1711, 2244, TÜSEB C/D ve AB"],
          ["uni_merkez", "Üniversite Uygulama ve Araştırma Merkezi", "ARDEB, 1004, 1505, TÜSEB ve BİDEB çağrıları"],
          ["vakif_enstitu", "Vakıf / Bağımsız Araştırma Enstitüsü", "AB Ufuk Avrupa, COST, MSCA, 1071 ve 25xx çağrıları"]
        ]
      },
      {
        metin: "Daha önce TÜBİTAK ARDEB veya uluslararası proje yürütücülüğünüz oldu mu?",
        aria: "Araştırmacı ARDEB tecrübesi", hedef: "tto-arastirmaci-ardeb", col: 3,
        secenekler: [
          ["fark_etmez", "Fark etmez", "2237-B için yürütücülük kontrol notu gösterilir"],
          ["evet", "Evet, Yürütücülüğüm Oldu", "2237-B Proje Eğitimi tam uygun olarak açılır"],
          ["hayir", "Hayır / Henüz Olmadı", "2237-B elenir; Ar-Ge ve kariyer çağrıları öne çıkar"]
        ]
      },
      {
        metin: "Yurt dışı hareketlilik / tersine beyin göçü durumunuz var mı?",
        aria: "Araştırmacı yurt dışı durumu", hedef: "tto-arastirmaci-yurtdisi", col: 3,
        secenekler: [
          ["tr_mevcut", "Türkiye’deki Kurumumda Yürüteceğim", "Standart ulusal ve uluslararası Ar-Ge çağrıları"],
          ["yurtdisi_donus", "Yurt Dışından Türkiye’ye Döneceğim", "2232 Lider/Genç ve 2236-A CoCirculation3 önceliklenir"],
          ["yurtdisi_gidis", "Yurt Dışına Araştırmaya Gideceğim", "2219, MSCA ve 25xx İkili İş Birliği önceliklenir"]
        ]
      }
    ],
    ogrenci: [
      {
        metin: "Eğitim düzeyiniz nedir?", aria: "Öğrenci eğitim düzeyi", hedef: "tto-ogrenci-duzey", col: 2,
        uyari: "Lütfen eğitim düzeyinizi seçiniz.",
        secenekler: [
          ["onlisans", "Ön Lisans", "2209-A/B, 1812 BiGG, TEKNOFEST"],
          ["lisans", "Lisans", "2209-A/B, STAR, TÜSEB A1"],
          ["yukseklisans", "Yüksek Lisans", "2210 Bursu, TÜSEB A2, BiGG"],
          ["doktora", "Doktora", "2211, 2214-A, 2244, 1002-A"],
          ["butunlesik_doktora", "Bütünleşik Doktora", "2211, 2214-A, 2244, 1002-A, TÜSEB A3"],
          ["tipta_uzmanlik", "Tıpta Uzmanlık (TUS)", "TÜSEB A3 (400K TL), 2224, BiGG"],
          ["dis_uzmanlik", "Diş Hekimliğinde Uzmanlık (DUS)", "TÜSEB A3 (400K TL), 2224, BiGG"],
          ["eczacilik_uzmanlik", "Eczacılıkta Uzmanlık (EUS)", "TÜSEB A3 (400K TL), 2224, BiGG"]
        ]
      },
      {
        metin: "Akademik aşamanız ve çalışma durumunuz nedir?", aria: "Öğrenci akademik ve çalışma durumu",
        hedef: "tto-ogrenci-durum", col: 2,
        secenekler: [
          ["fark_etmez", "Fark etmez / Tam Zamanlı Öğrenciyim", "Tüm düzeyinize uygun burs ve proje çağrıları"],
          ["lisans_1sinif", "1. Sınıf Lisans / Hazırlık Öğrencisiyim", "2209-A/B ve TEKNOFEST açık; 2247-C STAR en az 2. sınıf ister"],
          ["tez_asama", "Tez / Yeterlik Sonrası Aşamadayım", "2214-A Yurt Dışı Doktora, 1002-A ve TÜSEB A2/A3 önceliklenir"],
          ["calisiyor", "Bir İşyerinde Sigortalı Çalışıyorum", "2210/2211 kısmi burs tutarı hatırlatılır; 2244 öne çıkar"]
        ]
      },
      {
        metin: "Sanayi / sektör ortağınız veya girişim ekibiniz var mı?", aria: "Sanayi ortağı",
        hedef: "tto-sanayi-ortak", col: 2,
        secenekler: [
          ["fark_etmez", "Henüz belli değil", "Tüm uygun öğrenci çağrıları listelenir"],
          ["evet", "Evet, Sanayi Ortağım / Sanayi Danışmanım Var", "2209-B Sanayi Odaklı ve 2244 önceliklenir"],
          ["hayir", "Yalnızca Akademik Danışmanla Yürüteceğim", "2209-A, TÜSEB A1/A2/A3 ve 1002-A önceliklenir"],
          ["teknokent_girisim", "Teknokent / Kuluçka veya Girişim Ekibim Var", "1812 BiGG, GCIP ve TEKNOFEST önceliklenir"]
        ]
      },
      {
        metin: "Doktora dereceli akademik danışmanınız hazır mı?", aria: "Akademik danışman durumu",
        hedef: "tto-danisman-hazir", col: 3,
        secenekler: [
          ["evet", "Evet, Danışmanım Hazır"],
          ["araniyor", "Danışman Arıyorum (TTO Yönlendirmesi)"],
          ["hayir", "Danışmansız / Bağımsız Başvuracağım"]
        ]
      }
    ],
    girisimci: [
      {
        metin: "Şirket ve hukuki statünüz nedir?", aria: "Şirket durumu", hedef: "tto-sirket-durumu", col: 2,
        uyari: "Lütfen şirket durumunuzu seçiniz.",
        secenekler: [
          ["yok", "Şirketim Yok (Fikir / Prototip)", "1812 BiGG (1,35M TL), GCIP ve TEKNOFEST"],
          ["sahis_sirketi", "Şahıs İşletmem Var (0–3 Yıl)", "KOSGEB Girişimci (2,5M TL) uygun; TEYDEB Ltd./A.Ş. ister"],
          ["yeni_sirket", "Yeni Sermaye Şirketi — Ltd. / A.Ş. (0–3 Yıl)", "KOSGEB Girişimci (2,5M TL), 1507, 1501 ve EIC"],
          ["yerlesik", "Yerleşik KOBİ / Sermaye Şirketi (3+ Yıl)", "1501, 1509, Kapasite, Yeşil, Dijital ve EIC"]
        ]
      },
      {
        metin: "Üniversite eğitim ve kurucu durumunuz nedir?", aria: "Eğitim durumu", hedef: "tto-girisimci-egitim", col: 2,
        secenekler: [
          ["mezun", "Üniversite Mezunu", "Ön lisans, lisans veya lisansüstü — 1812 BiGG tam uygun"],
          ["ogrenci", "Üniversite Öğrencisi", "Son sınıf / lisansüstü — 1812 BiGG & TEKNOFEST uygun"],
          ["akademisyen_girisim", "Akademisyen / Doktoralı Kurucu (Spin-off)", "1812 BiGG, 1602 Patent ve EIC derin teknoloji önceliklenir"],
          ["diger", "Lise / Diğer", "KOSGEB Girişimci, TEKNOFEST & şirket sonrası TEYDEB (BiGG elenir)"]
        ]
      },
      {
        metin: "Ürününüzün olgunluk aşaması (TRL) veya özel girişimci statünüz nedir?", aria: "Girişim olgunluğu",
        hedef: "tto-girisim-olgunluk", col: 2,
        secenekler: [
          ["fark_etmez", "Fark etmez / Genel Teknoloji Girişimi", "Tüm uygun girişimcilik programları listelenir"],
          ["fikir_prototip", "Fikir / İlk Prototip Aşaması (TRL 1–4)", "1812 BiGG, GCIP ve 1507 KOBİ Başlangıç önceliklenir"],
          ["mvp_ticarilesme", "Çalışan Ürün / Müşteri Doğrulaması (TRL 5–7)", "KOSGEB İş Geliştirme, 1501 ve EIC Accelerator önceliklenir"],
          ["kadin_genc_yesil", "Kadın / Genç Girişimci veya Temiz Teknoloji", "KOSGEB +150K TL ek üst limit & GCIP ödülleri önceliklenir"]
        ]
      },
      {
        metin: "Teknokent / Kuluçka veya TTO ön kuluçka desteğiniz var mı?", aria: "Kuluçka durumu",
        hedef: "tto-girisim-kulucka", col: 3,
        secenekler: [
          ["fark_etmez", "Henüz belli değil"],
          ["evet", "Evet, Teknokent / BİGG Kuruluşuyla"],
          ["hayir", "Hayır, Samsun-TTO Desteği İsterim"]
        ]
      }
    ],
    mezun_takim: [
      {
        metin: "Başvuru şekliniz nedir?", aria: "Başvuru şekli", hedef: "tto-takim-sekli", col: 2,
        secenekler: [
          ["yarisma_takimi", "TEKNOFEST / Ulusal Proje Yarışma Takımı", "TEKNOFEST ve 4001-A (100K TL) öne çıkar"],
          ["uluslararasi_takim", "Uluslararası Yarışma Takımı (İHA / Roket / Robotik)", "TÜBİTAK 4001-B (245K TL) uluslararası destek öne çıkar"],
          ["bireysel_mezun", "Bireysel Üniversite Mezunu", "1812 BiGG, 1602 Patent ve 2224 bildiri destekleri"],
          ["buluscu_ekip", "Buluşçu / Patent Başvurusu Yapacak Ekip", "1602 Patent Desteği ve 1812 BiGG önceliklenir"]
        ]
      },
      {
        metin: "Teknoloji şirketi kurma / girişimcilik hedefiniz var mı?", aria: "Şirketleşme hedefi",
        hedef: "tto-takim-sirketlesme", col: 3,
        secenekler: [
          ["hayir", "Hayır, Yarışma / Etkinlik / Patent Odaklı"],
          ["evet", "Evet, Teknoloji Şirketi Kurmak İstiyorum (BiGG)"],
          ["yesil_girisim", "Evet, Temiz Teknoloji Girişimi (GCIP + BiGG)"]
        ]
      },
      {
        metin: "Hedeflediğiniz yarışma veya bilimsel etkinliğin kapsamı nedir?", aria: "Etkinlik kapsamı",
        hedef: "tto-takim-kapsam", col: 3,
        secenekler: [
          ["fark_etmez", "Fark etmez"],
          ["ulusal", "Ulusal (Yurt İçi — 4001-A / 2224-B)"],
          ["uluslararasi", "Uluslararası (Yurt Dışı — 4001-B / 2224-A / GCIP)"]
        ]
      }
    ],
    sanayici: [
      {
        metin: "İşletme ölçeğiniz nedir?", aria: "İşletme ölçeği", hedef: "tto-isletme-olcek", col: 2,
        uyari: "Lütfen işletme ölçeğinizi seçiniz.",
        secenekler: [
          ["mikro", "Mikro İşletme", "10’dan az çalışan · Tüm KOBİ hibe ve kredileri"],
          ["kucuk_kobi", "Küçük Ölçekli KOBİ", "50’den az çalışan · 1501, 1507 ve KOSGEB"],
          ["orta_kobi", "Orta Ölçekli KOBİ", "250’den az çalışan · 1832 (26M TL), 1833 (28M) ve KOSGEB"],
          ["buyuk", "Büyük Ölçekli İşletme", "250+ çalışan · 1511, 1832 (55M), 1833 (70M), 1707"]
        ]
      },
      {
        metin: "Firmanızın Ar-Ge geçmişi ve kurumsal statüsü nedir?", aria: "Firma Ar-Ge statüsü",
        hedef: "tto-firma-arge-durum", col: 2,
        secenekler: [
          ["fark_etmez", "Fark etmez / Genel Sermaye Şirketi", "Tüm uygun TEYDEB, KOSGEB ve AB destekleri"],
          ["ilk_arge", "İlk Kez TÜBİTAK Ar-Ge Başvurusu (0–5 Proje)", "1507 KOBİ Başlangıç (%75) ve 1501 ilk 5 proje %75 hibe"],
          ["arge_merkezi", "Bakanlık Onaylı Ar-Ge / Tasarım Merkezi Var", "1511, 1711, 1833, 2244 Sanayi Doktorası ve AB öne çıkar"],
          ["ihracat_yuksek_tek", "Yüksek Teknoloji / İhracat / Savunma (EYDEP)", "KOSGEB Kapasite (30M TL), Küresel (75M), 1509 & 1709"]
        ]
      },
      {
        metin: "Planladığınız iş birliği veya sipariş ortaklığı modeli nedir?", aria: "Sipariş ve sanayi ortaklığı",
        hedef: "tto-siparis-ortak", col: 3,
        secenekler: [
          ["hayir", "Tek Başımıza (Firma İçi Ar-Ge)"],
          ["evet", "Müşteri–Tedarikçi Sipariş Ortaklığı (1707)"],
          ["uni_ortak", "Üniversite / Akademisyen Ortaklığı (1505 / 2244)"]
        ]
      },
      {
        metin: "KOSGEB veri tabanına aktif kaydınız bulunuyor mu?", aria: "KOSGEB aktif kayıt",
        hedef: "tto-kosgeb-kayit", col: 3,
        secenekler: [["fark_etmez", "Emin değilim"], ["evet", "Evet, kaydımız aktif"], ["hayir", "Hayır"]]
      },
      {
        metin: "Öncelikli dönüşüm veya yatırım ekseniniz var mı?", aria: "Sanayi dönüşüm ekseni",
        hedef: "tto-sanayi-eksen", col: 2,
        secenekler: [
          ["fark_etmez", "Fark etmez / Genel Ar-Ge & Yatırım", "Tüm uygun sanayi ve dönüşüm çağrıları"],
          ["yesil_karbon", "Yeşil Dönüşüm / Karbon / Enerji Verimliliği", "1832, 1833 SAYEM ve KOSGEB Yeşil Sanayi önceliklenir"],
          ["dijital_yz", "Dijital Dönüşüm / ERP / Yapay Zekâ", "1711 Yapay Zekâ, KOSGEB Dijital ve Dijital Avrupa öne çıkar"],
          ["ihracat_uluslararasi", "Yurt Dışı Ortaklık / İhracat / Küresel Ölçek", "1509, 1709 Eurostars, KOSGEB Küresel ve EIC öne çıkar"]
        ]
      }
    ],
    kurumsal: [
      {
        metin: "Proje yürütücüsünün en az eğitim derecesi nedir?", aria: "Kurumsal yürütücü derecesi",
        hedef: "tto-kurumsal-derece", col: 2, uyari: "Lütfen proje yürütücüsünün eğitim derecesini seçiniz.",
        secenekler: [
          ["doktora", "Doktora / Tıpta Uzmanlık", "1003, 1007, TÜSEB, 2223 ve 4004+"],
          ["yuksek_lisans", "Yüksek Lisans", "4004, 4005, 4008, 1005 ve 1007"],
          ["lisans", "Lisans (4 Yıllık)", "4007, 4009, 1005, 1503 ve OKA"],
          ["kurum_temsilcisi", "Kurum / Birim Yöneticisi (Akademik Ortakla)", "OKA, 1503, 4007, 4009, 1007 Müşteri Kurum ve AB"]
        ]
      },
      {
        metin: "Projedeki kurumsal rolünüz nasıl olacak?", aria: "Kurumsal proje rolü",
        hedef: "tto-kurumsal-rol", col: 2,
        secenekler: [
          ["fark_etmez", "Fark etmez", "Tüm kurumsal çağrılar listelenir"],
          ["yurutucu", "Başvuru Sahibi / Proje Yürütücü Kurum", "OKA, 4004–4009, 1503, TÜSEB ve AB yürütücülük"],
          ["musteri_kamu", "Müşteri Kurum (İhtiyacımızı Üniversite/Sanayi Çözsün)", "TÜBİTAK 1007 KAMAG ve 1505 en üst sırada önceliklenir"],
          ["paydas_ortak", "Paydaş / Konsorsiyum Ortağı (Üniversite / AB)", "Ufuk Avrupa, Dijital Avrupa, 1004, 1503 ve 1833 öne çıkar"]
        ]
      },
      {
        metin: "Hedeflediğiniz kurumsal faaliyet ve etki alanı nedir?", aria: "Kurumsal faaliyet alanı",
        hedef: "tto-kurumsal-faaliyet", col: 2,
        secenekler: [
          ["fark_etmez", "Fark etmez", "Tüm alanlar eşit ağırlıkta listelenir"],
          ["kamu_arge_saglik", "Kamu Ar-Ge / Klinik ve Sağlık Altyapısı", "1007 KAMAG, 1003, 1004 ve TÜSEB çağrıları öne çıkar"],
          ["bilim_toplum", "Bilim Şenliği / Doğa / Öğretmen / Özel Eğitim / Köy Okulu", "TÜBİTAK 4004, 4005, 4007, 4008 ve 4009 öne çıkar"],
          ["bolgesel_etkinlik", "Bölgesel Kalkınma (TR83) / Proje Pazarı / Uluslararası Ağ", "OKA, 1503, 2223, COST ve AB çağrıları öne çıkar"]
        ]
      }
    ]
  };

  /* Tek kaynaklı form alanları (41 aktif alan): [cevapAnahtarı, domId, varsayılan, tip] */
  const FORM_ALANLARI = [
    ["profil", "tto-profil", ""],
    ["akademikDerece", "tto-akademik-derece", ""],
    ["ardebTecrube", "tto-ardeb-tecrube", "hayir"],
    ["yabanciDil", "tto-yabanci-dil", "fark_etmez"],
    ["yurtdisiDurum", "tto-yurtdisi-durum", "tr_mevcut"],
    ["mecburiHizmet", "tto-mecburi-hizmet", ""],
    ["tipKidem", "tto-tip-kidem", "fark_etmez"],
    ["klinikOdak", "tto-klinik-odak", "fark_etmez"],
    ["tipArdeb", "tto-tip-ardeb", "hayir"],
    ["arastirmaciDerece", "tto-arastirmaci-derece", ""],
    ["arastirmaciKurum", "tto-arastirmaci-kurum", "kamu_enstitu"],
    ["arastirmaciArdeb", "tto-arastirmaci-ardeb", "fark_etmez"],
    ["arastirmaciYurtdisi", "tto-arastirmaci-yurtdisi", "tr_mevcut"],
    ["ogrenciDuzey", "tto-ogrenci-duzey", ""],
    ["ogrenciDurum", "tto-ogrenci-durum", "fark_etmez"],
    ["sanayiOrtak", "tto-sanayi-ortak", "fark_etmez"],
    ["danismanHazir", "tto-danisman-hazir", "evet"],
    ["sirketDurumu", "tto-sirket-durumu", ""],
    ["girisimciEgitim", "tto-girisimci-egitim", "mezun"],
    ["girisimOlgunluk", "tto-girisim-olgunluk", "fark_etmez"],
    ["girisimKulucka", "tto-girisim-kulucka", "fark_etmez"],
    ["takimSekli", "tto-takim-sekli", "yarisma_takimi"],
    ["takimSirketlesme", "tto-takim-sirketlesme", "hayir"],
    ["takimKapsam", "tto-takim-kapsam", "fark_etmez"],
    ["isletmeOlcek", "tto-isletme-olcek", ""],
    ["ekosistem", "tto-ekosistem", "standart"],
    ["firmaArgeDurum", "tto-firma-arge-durum", "fark_etmez"],
    ["siparisOrtak", "tto-siparis-ortak", "hayir"],
    ["kosgebKayit", "tto-kosgeb-kayit", "fark_etmez"],
    ["sanayiEksen", "tto-sanayi-eksen", "fark_etmez"],
    ["kurumsalDerece", "tto-kurumsal-derece", ""],
    ["kurumsalRol", "tto-kurumsal-rol", "fark_etmez"],
    ["kurumsalFaaliyet", "tto-kurumsal-faaliyet", "fark_etmez"],
    ["amac", "tto-amac", "fark_etmez"],
    ["alan", "tto-alan", "fark_etmez"],
    ["isbirligi", "tto-isbirligi", "fark_etmez"],
    ["butceTL", "tto-butce", "0", "num"],
    ["sureAy", "tto-sure", "0", "num"],
    ["destekTuru", "tto-destek-turu", "fark_etmez"],
    ["zamanlama", "tto-zamanlama", "fark_etmez"],
    ["ozet", "tto-ozet", "", "trim"]
  ];

  const IKONLAR = {
    mail: ["M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z", "M22 6l-10 7L2 6"],
    tel: ["M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"],
    belge: ["M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z", "M14 2v6h6"],
    portal: ["M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6", "M15 3h6v6", "M10 14L21 3"],
    kopyala: ["M9 9h13v13H9z", "M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"]
  };

  /* ==========================================================================
     YARDIMCI FONKSİYONLAR, VERİ HİDRASYONU & SAF DOM ÜRETİCİLERİ
     ========================================================================== */
  const $ = function (id) { return document.getElementById(id); };
  const trNormalize = function (m) {
    return String(m || "").toLocaleLowerCase("tr-TR").replace(/â/g, "a").replace(/î/g, "i").replace(/û/g, "u");
  };
  const tlFormatla = function (t) { return (!t || t <= 0) ? "Çağrı bazlı" : t.toLocaleString("tr-TR") + " TL"; };
  const kurumsalProfilMi = function (p) { return p === "kamu_kurumu" || p === "belediye_bilim" || p === "hastane" || p === "stk_oda"; };
  const sanayiProfilMi = function (p) { return p === "sanayici" || p === "teknokent_firma"; };
  const aktifGrupAnahtari = function (p) { return kurumsalProfilMi(p) ? "kurumsal" : (sanayiProfilMi(p) ? "sanayici" : p); };
  const cagriKisaKod = function (c) { return (!c.kod || c.kod === c.kurum) ? c.kurum : c.kurum + " " + c.kod; };
  const cagriBaslikMetni = function (c) { return cagriKisaKod(c) + " — " + c.ad; };
  const puanKarsilastir = function (a, b) { return (b.puan - a.puan) || (b.oncelik - a.oncelik); };

  function gecikmeliCalistir(fn, ms) {
    let zamanlayici = null;
    return function () {
      const args = arguments, ctx = this;
      if (zamanlayici) { clearTimeout(zamanlayici); }
      zamanlayici = setTimeout(function () { fn.apply(ctx, args); }, ms);
    };
  }

  function elOlustur(etiket, ozellikler, cocuklar) {
    const node = document.createElement(etiket);
    if (ozellikler) {
      Object.keys(ozellikler).forEach(function (k) {
        const v = ozellikler[k];
        if (v === undefined || v === null || v === false) { return; }
        if (k === "cls") { node.className = v; }
        else if (k === "text") { node.textContent = v; }
        else if (k === "id" || k === "type" || k === "href" || k === "target" || k === "rel" || k === "checked" || k === "value" || k === "max" || k === "hidden") { node[k] = v; }
        else { node.setAttribute(k, String(v)); }
      });
    }
    if (cocuklar) {
      cocuklar.forEach(function (c) {
        if (c === undefined || c === null || c === false) { return; }
        node.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
      });
    }
    return node;
  }

  function disLink(href, metin, cls) {
    return elOlustur("a", { cls: cls, href: href, target: "_blank", rel: "noopener noreferrer", text: metin });
  }

  function parcaIleDoldur(hedef, ekleFn) {
    hedef.textContent = "";
    const frag = typeof document.createDocumentFragment === "function" ? document.createDocumentFragment() : null;
    ekleFn(frag || hedef);
    if (frag) { hedef.appendChild(frag); }
  }

  function secenekDoldur(selectEl, sozluk, haricAnahtar) {
    if (!selectEl) { return; }
    const mevcutlar = {};
    if (selectEl.options) {
      for (let i = 0; i < selectEl.options.length; i++) { mevcutlar[selectEl.options[i].value] = true; }
    }
    Object.keys(sozluk).forEach(function (k) {
      if (k === haricAnahtar || mevcutlar[k]) { return; }
      selectEl.appendChild(elOlustur("option", { value: k, text: sozluk[k] }));
    });
  }

  function svgIkonOlustur(yollar) {
    if (typeof document.createElementNS !== "function") { return null; }
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    [["width", "13"], ["height", "13"], ["viewBox", "0 0 24 24"], ["aria-hidden", "true"]].forEach(function (kv) {
      svg.setAttribute(kv[0], kv[1]);
    });
    yollar.forEach(function (d) {
      const p = document.createElementNS(ns, "path");
      p.setAttribute("d", d);
      svg.appendChild(p);
    });
    return svg;
  }

  function ikonluMetinEkle(hedefEl, yollar, metin) {
    const ikon = svgIkonOlustur(yollar);
    if (ikon) { hedefEl.appendChild(ikon); }
    const span = elOlustur("span", { text: metin });
    hedefEl.appendChild(span);
    return span;
  }

  function uyariAyarla(el, mesaj) {
    if (!el) { return; }
    el.textContent = mesaj || "";
    el.hidden = !mesaj;
  }

  function donemUygunMu(cagri, donem) {
    if (donem === "surekli") { return cagri.surekliAcik; }
    return cagri.donemler.indexOf(donem) !== -1;
  }

  function dereceUygunMu(cagri, derece) {
    const dr = derece === "doktora_7yil" || derece === "doktora_7ustu" || derece === "doktora";
    const yl = dr || derece === "yuksek_lisans";
    if (cagri.doktoraIlk7YilGerekli && derece !== "doktora_7yil") { return false; }
    if (cagri.doktoraGerekli && !dr) { return false; }
    if (cagri.ylGerekli && !yl) { return false; }
    return true;
  }

  /* 70 programın varsayılan alanlarını, genişletilmiş disiplin/ortaklık/düzey kapsamını, O(1) dizinini ve arama önbelleğini tek seferde hidrate et */
  const CAGRI_MAP = {};
  const COK_UNI_BILTO = ["tubitak-4004", "tubitak-4005", "tubitak-4007", "tubitak-4008"];
  const ekleYoksa = function (dizi, deger) { if (dizi.indexOf(deger) === -1) { dizi.push(deger); } };
  TTO_CAGRILAR.forEach(function (c) {
    CAGRI_MAP[c.id] = c;
    c.surekliAcik = Boolean(c.surekliAcik);
    if (c.maxButceTL === undefined) { c.maxButceTL = 0; }
    if (!c.alanlar) { c.alanlar = ["tumu"]; }
    if (c.alanlar.indexOf("tumu") === -1) {
      if (c.alanlar.indexOf("tip_saglik") !== -1) { ekleYoksa(c.alanlar, "eczacilik_biyoteknoloji"); }
      if (c.alanlar.indexOf("sosyal_bilimler") !== -1) {
        ekleYoksa(c.alanlar, "hukuk_kamu_yonetimi");
        ekleYoksa(c.alanlar, "sanat_iletisim_medya");
      }
      if (c.alanlar.indexOf("muhendislik") !== -1 && !c.sadeceSaglik) {
        ekleYoksa(c.alanlar, "mimarlik_tasarim");
        ekleYoksa(c.alanlar, "denizcilik_lojistik");
      }
    }
    if (c.ogrenciDuzeyi) {
      if (c.ogrenciDuzeyi.indexOf("doktora") !== -1) { ekleYoksa(c.ogrenciDuzeyi, "butunlesik_doktora"); }
      if (c.ogrenciDuzeyi.indexOf("dis_uzmanlik") !== -1) { ekleYoksa(c.ogrenciDuzeyi, "eczacilik_uzmanlik"); }
    }
    if (c.isbirligi.indexOf("universite_ici") !== -1 && (["B", "D", "F", "G"].indexOf(c.kategori) !== -1 || COK_UNI_BILTO.indexOf(c.id) !== -1)) {
      ekleYoksa(c.isbirligi, "cok_universiteli");
    }
    if ((c.sadeceSaglik || c.kimler.indexOf("hastane") !== -1 || c.kimler.indexOf("tip_uzmani") !== -1) && c.isbirligi.some(function (x) { return x !== "bireysel"; })) {
      ekleYoksa(c.isbirligi, "hastane_klinik_ortak");
    }
    if (!c.donemler) { c.donemler = c.surekliAcik ? ["surekli", "q1", "q2", "q3", "q4"] : ["q1", "q2", "q3", "q4"]; }
    if (!c.ttoBirimi) { c.ttoBirimi = "arge"; }
    if (!c.destekTuru) { c.destekTuru = "hibe_100"; }
    if (c.portal) {
      c.basvuruPortali = PORTALLAR[c.portal] || c.portal;
    } else if (!c.basvuruPortali) {
      c.basvuruPortali = c.resmiLink;
    }
    c._kucukAnahtarlar = (c.anahtarKelimeler || []).map(function (k) { return { ham: k, kucuk: trNormalize(k) }; });
    c._aramaHavuzu = trNormalize(
      c.kurum + " " + c.kod + " " + c.ad + " " + c.ozet + " " + c.butceMetin + " " +
      c.basvuruDonemi + " " + (c.ozelNot || "") + " " + (c.anahtarKelimeler || []).join(" ")
    );
  });

  /* ==========================================================================
     DOM REFERANSLARI & DURUM
     ========================================================================== */
  const form = $("tto-form");
  const profilInput = $("tto-profil");
  if (!form || !profilInput) { return; }

  const alanElMap = {};
  FORM_ALANLARI.forEach(function (f) { alanElMap[f[0]] = $(f[1]); });

  const profilKartlariKapsayici = $("tto-profil-kartlari");
  const adim2GruplariEl = $("tto-adim2-gruplari");
  const adimPanelleri = { 1: $("tto-adim-1"), 2: $("tto-adim-2"), 3: $("tto-adim-3"), 4: $("tto-adim-4") };
  const sekmeButonlari = { 1: $("tto-sekme-1"), 2: $("tto-sekme-2"), 3: $("tto-sekme-3"), 4: $("tto-sekme-4") };

  const heroToplamEl = $("tto-hero-toplam");
  const canliSayiEl = $("tto-canli-sayi");
  const canliToplamEl = $("tto-canli-toplam");
  const heroAdimBilgiEl = $("tto-hero-adim-bilgi");
  const adim1Uyari = $("tto-adim1-uyari");
  const adim2Uyari = $("tto-adim2-uyari");
  const adim2ProfilAdEl = $("tto-adim2-profil-ad");
  const ilerlemeDolguEl = $("tto-ilerleme-dolgu");

  const geriBtn = $("tto-geri-btn");
  const ileriBtn = $("tto-ileri-btn");
  const bulBtn = $("tto-bul-btn");
  const hizliSonucBtn = $("tto-hizli-sonuc-btn");
  const amacKartlariEl = $("tto-amac-kartlari");
  const tumHedeflerBtn = $("tto-tum-hedefler-btn");
  const konuEtiketleriEl = $("tto-konu-etiketleri");

  const sonuclarBolumu = $("tto-sonuclar");
  const sonucBaslik = $("tto-sonuc-baslik");
  const sonucOzet = $("tto-sonuc-ozet");
  const secimOzetiEl = $("tto-secim-ozeti");
  const bilgiNotlari = $("tto-bilgi-notlari");
  const sonucKategoriSecim = $("tto-sonuc-kategori");
  const sonucSiralaSecim = $("tto-sonuc-sirala");
  const sonucAraInput = $("tto-sonuc-ara");
  const sadeceSurekliSecim = $("tto-sadece-surekli");
  const sadeceHibe100Secim = $("tto-sadece-hibe100");
  const sadeceUluslararasiSecim = $("tto-sadece-uluslararasi");
  const filtreTemizleBtn = $("tto-filtre-temizle");
  const filtreSayacEl = $("tto-filtre-sayac");
  const sonucListesi = $("tto-sonuc-listesi");
  const duzenleBtn = $("tto-duzenle-btn");
  const yeniBtn = $("tto-yeni-btn");
  const yazdirBtn = $("tto-yazdir-btn");

  const karsilastirUyariEl = $("tto-karsilastir-uyari");
  const karsilastirmaBolumu = $("tto-karsilastirma");
  const karsilastirSayiEl = $("tto-karsilastir-sayi");
  const karsilastirGovde = $("tto-karsilastir-govde");
  const karsilastirTemizleBtn = $("tto-karsilastir-temizle");

  const katalogDetayEl = $("tto-tum-programlar-detay");
  const toplamSayiEl = $("tto-toplam-sayi");
  const tabloTumuOptEl = $("tto-tablo-tumu-opt");
  const tabloKategoriSecim = $("tto-tablo-kategori");
  const tabloDonemSecim = $("tto-tablo-donem");
  const tabloAraInput = $("tto-tablo-ara");
  const tabloBilgiEl = $("tto-tablo-bilgi");
  const programTablosu = $("tto-program-tablosu");

  const gruplar = {};
  let aktifAdim = 1;
  let tumHedefleriGoster = false;
  let sonCevap = null;
  let sonEslesenler = [];
  let karsilastirmaIdleri = [];

  /* Tek kaynaklı <select> seçeneklerini sözlüklerden doldur */
  secenekDoldur(alanElMap.alan, ETIKET_ALAN, "fark_etmez");
  secenekDoldur(alanElMap.isbirligi, ETIKET_ISBIRLIGI, "fark_etmez");
  secenekDoldur(sonucKategoriSecim, KATEGORI_ADLARI);
  secenekDoldur(tabloKategoriSecim, KATEGORI_ADLARI);
  secenekDoldur(tabloDonemSecim, ETIKET_ZAMANLAMA, "fark_etmez");

  function toplamSayilariSenkronla() {
    const toplam = String(TTO_CAGRILAR.length);
    if (heroToplamEl) { heroToplamEl.textContent = toplam; }
    if (canliToplamEl) { canliToplamEl.textContent = toplam; }
    if (toplamSayiEl) { toplamSayiEl.textContent = toplam; }
    if (tabloTumuOptEl) { tabloTumuOptEl.textContent = "Tüm Kategoriler (" + toplam + " Program)"; }
  }

  /* ==========================================================================
     BÖLÜM 3: 4 ADIMLI SİHİRBAZ, VERİ ODAKLI ADIM 2 & KÜMELİ HEDEFLER
     ========================================================================== */
  function radyoGrubuKlavyeBagla(kapsayici, secici) {
    if (!kapsayici || typeof kapsayici.addEventListener !== "function") { return; }
    kapsayici.addEventListener("keydown", function (e) {
      if (!e || (e.key !== "ArrowRight" && e.key !== "ArrowDown" && e.key !== "ArrowLeft" && e.key !== "ArrowUp")) { return; }
      const kartlar = Array.prototype.slice.call(kapsayici.querySelectorAll(secici)).filter(function (el) { return !el.hidden; });
      const idx = kartlar.indexOf(document.activeElement);
      if (idx === -1) { return; }
      e.preventDefault();
      const hedef = kartlar[(idx + (e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : -1) + kartlar.length) % kartlar.length];
      if (typeof hedef.focus === "function") { hedef.focus(); }
      if (typeof hedef.click === "function") { hedef.click(); }
    });
  }

  function adim2GruplariniCiz() {
    if (!adim2GruplariEl) { return; }
    parcaIleDoldur(adim2GruplariEl, function (hedef) {
      Object.keys(ADIM2_GRUPLARI).forEach(function (grupKey) {
        const grupDiv = elOlustur("div", { id: "tto-grup-" + grupKey, cls: "tto-kosullu-grup", hidden: true });
        ADIM2_GRUPLARI[grupKey].forEach(function (soru) {
          const grid = elOlustur("div", {
            cls: "tto-secenek-grid tto-col-" + soru.col,
            role: "radiogroup",
            "aria-label": soru.aria
          });
          soru.secenekler.forEach(function (opt) {
            const btn = elOlustur("button", {
              type: "button",
              cls: "tto-secenek-kart",
              role: "radio",
              "aria-checked": "false",
              "data-hedef": soru.hedef,
              "data-deger": opt[0]
            }, [
              elOlustur("span", { cls: "tto-secenek-ad", text: opt[1] }),
              opt[2] ? elOlustur("span", { cls: "tto-secenek-alt", text: opt[2] }) : null
            ]);
            btn.addEventListener("click", function () {
              const inp = $(soru.hedef);
              if (!inp) { return; }
              inp.value = opt[0];
              secenekKartlariniSenkronla();
              uyariAyarla(adim2Uyari, "");
              hizliSonucButonunuGuncelle();
              canliSayaciGuncelle();
            });
            grid.appendChild(btn);
          });
          radyoGrubuKlavyeBagla(grid, ".tto-secenek-kart");

          grupDiv.appendChild(elOlustur("div", { cls: "tto-soru-blok" }, [
            elOlustur("div", { cls: "tto-soru-baslik" }, [
              elOlustur("p", { cls: "tto-soru-metin", text: soru.metin }),
              elOlustur("span", { cls: soru.uyari ? "tto-soru-zorunlu" : "tto-soru-opsiyonel", text: soru.uyari ? "Zorunlu" : "İsteğe bağlı" })
            ]),
            grid
          ]));
        });
        gruplar[grupKey] = grupDiv;
        hedef.appendChild(grupDiv);
      });
    });
  }

  function adim1GecerliMi(uyariYaz) {
    if (!profilInput.value) {
      if (uyariYaz) { uyariAyarla(adim1Uyari, "Lütfen devam etmeden önce 1. adımda bir başvuru profili seçiniz."); }
      return false;
    }
    uyariAyarla(adim1Uyari, "");
    return true;
  }

  function adim2GecerliMi(uyariYaz) {
    const p = profilInput.value;
    if (!p) {
      if (uyariYaz) { uyariAyarla(adim1Uyari, "Lütfen önce 1. adımda başvuru profilinizi seçiniz."); }
      return false;
    }
    const sorular = ADIM2_GRUPLARI[aktifGrupAnahtari(p)] || [];
    for (let i = 0; i < sorular.length; i++) {
      if (sorular[i].uyari) {
        const inp = $(sorular[i].hedef);
        if (!inp || !inp.value) {
          if (uyariYaz) { uyariAyarla(adim2Uyari, sorular[i].uyari); }
          return false;
        }
      }
    }
    uyariAyarla(adim2Uyari, "");
    return true;
  }

  function hizliSonucButonunuGuncelle() {
    if (!hizliSonucBtn) { return; }
    hizliSonucBtn.hidden = !((aktifAdim === 2 && adim2GecerliMi(false)) || aktifAdim === 3);
  }

  function secenekKartlariniSenkronla() {
    if (!adimPanelleri[2] || typeof adimPanelleri[2].querySelectorAll !== "function") { return; }
    const kartlar = adimPanelleri[2].querySelectorAll(".tto-secenek-kart");
    for (let i = 0; i < kartlar.length; i++) {
      const inp = $(kartlar[i].getAttribute("data-hedef"));
      if (inp) {
        kartlar[i].setAttribute("aria-checked", inp.value === kartlar[i].getAttribute("data-deger") ? "true" : "false");
      }
    }
  }

  function amacKartlariniCiz() {
    if (!amacKartlariEl) { return; }
    const profilBazCevap = Object.assign({}, cevaplariTopla(), {
      amac: "fark_etmez", alan: "fark_etmez", isbirligi: "fark_etmez",
      butceTL: 0, sureAy: 0, destekTuru: "fark_etmez", zamanlama: "fark_etmez", ozet: ""
    });

    const hedefSayilari = {};
    let toplamUygun = 0;
    for (let i = 0; i < TTO_CAGRILAR.length; i++) {
      const c = TTO_CAGRILAR[i];
      if (!cagriUygunMu(c, profilBazCevap)) { continue; }
      toplamUygun++;
      (c.amaclar || []).forEach(function (a) { hedefSayilari[a] = (hedefSayilari[a] || 0) + 1; });
    }

    const tumAnahtarlar = Object.keys(ETIKET_AMAC).filter(function (k) { return k !== "fark_etmez"; });
    const uyumluSayi = tumAnahtarlar.filter(function (k) { return (hedefSayilari[k] || 0) > 0; }).length;

    if (tumHedeflerBtn) {
      tumHedeflerBtn.hidden = (tumAnahtarlar.length === uyumluSayi);
      tumHedeflerBtn.textContent = tumHedefleriGoster
        ? "Yalnızca profilime uygunları göster (" + uyumluSayi + ")"
        : "Tüm " + tumAnahtarlar.length + " hedefi göster";
    }

    const kartOlustur = function (deger, ad, adet, tumuMu) {
      const btn = elOlustur("button", {
        type: "button",
        cls: tumuMu ? "tto-amac-kart tto-amac-tumu" : "tto-amac-kart",
        role: "radio",
        "aria-checked": alanElMap.amac.value === deger ? "true" : "false",
        "data-amac": deger
      }, [
        elOlustur("span", { cls: "tto-amac-ad", text: ad }),
        elOlustur("span", { cls: "tto-amac-adet", text: adet + " program" })
      ]);
      btn.addEventListener("click", function () {
        alanElMap.amac.value = deger;
        const butonlar = amacKartlariEl.querySelectorAll(".tto-amac-kart");
        for (let i = 0; i < butonlar.length; i++) {
          butonlar[i].setAttribute("aria-checked", butonlar[i].getAttribute("data-amac") === deger ? "true" : "false");
        }
        canliSayaciGuncelle();
      });
      return btn;
    };

    parcaIleDoldur(amacKartlariEl, function (hedef) {
      hedef.appendChild(kartOlustur("fark_etmez", "Fark etmez — Profilime uygun tüm destek türlerini göster", toplamUygun, true));
      AMAC_KUMELERI.forEach(function (kume) {
        const list = kume.anahtarlar.filter(function (k) { return tumHedefleriGoster || (hedefSayilari[k] || 0) > 0; });
        if (!list.length) { return; }
        hedef.appendChild(elOlustur("div", { cls: "tto-amac-kume" }, [
          elOlustur("div", { cls: "tto-kume-baslik" }, [
            elOlustur("span", { cls: "tto-kume-etiket", text: kume.baslik }),
            elOlustur("span", { cls: "tto-kume-cizgi", "aria-hidden": "true" }),
            elOlustur("span", { cls: "tto-kume-adet", text: list.length + " hedef" })
          ]),
          elOlustur("div", { cls: "tto-amac-grid" }, list.map(function (k) {
            return kartOlustur(k, ETIKET_AMAC[k], hedefSayilari[k] || 0, false);
          }))
        ]));
      });
    });
    iframeYukseklikBildir();
  }

  function adimaGit(hedefAdim) {
    aktifAdim = (hedefAdim > 1 && !adim1GecerliMi(true)) ? 1 : (hedefAdim > 2 && !adim2GecerliMi(true)) ? 2 : hedefAdim;

    [1, 2, 3, 4].forEach(function (no) {
      if (adimPanelleri[no]) { adimPanelleri[no].hidden = (no !== aktifAdim); }
      const btn = sekmeButonlari[no];
      if (!btn) { return; }
      if (no === aktifAdim) { btn.setAttribute("aria-current", "step"); }
      else { btn.removeAttribute("aria-current"); }
      btn.classList[no < aktifAdim ? "add" : "remove"]("tto-adim-tamam");
    });

    if (ilerlemeDolguEl) { ilerlemeDolguEl.setAttribute("data-adim", String(aktifAdim)); }
    if (heroAdimBilgiEl) { heroAdimBilgiEl.textContent = ADIM_BASLIKLARI[aktifAdim] || ""; }
    if (aktifAdim === 2) { secenekKartlariniSenkronla(); }
    if (aktifAdim === 3) { amacKartlariniCiz(); }

    geriBtn.hidden = (aktifAdim === 1);
    ileriBtn.hidden = (aktifAdim === 4);
    bulBtn.hidden = (aktifAdim !== 4);
    hizliSonucButonunuGuncelle();
    iframeYukseklikBildir();
  }

  function kosulluAlanlariGuncelle(profilDegistiMi) {
    const p = profilInput.value;
    if (profilKartlariKapsayici) {
      const kartlar = profilKartlariKapsayici.querySelectorAll(".tto-profil-kart");
      for (let i = 0; i < kartlar.length; i++) {
        kartlar[i].setAttribute("aria-checked", kartlar[i].getAttribute("data-profil") === p ? "true" : "false");
      }
    }
    if (alanElMap.ekosistem) { alanElMap.ekosistem.value = p === "teknokent_firma" ? "teknokent" : "standart"; }
    if (adim2ProfilAdEl) { adim2ProfilAdEl.textContent = p ? (ETIKET_PROFIL[p] || p) : "Profil Seçiniz"; }
    if (profilDegistiMi && alanElMap.amac) {
      alanElMap.amac.value = "fark_etmez";
      tumHedefleriGoster = false;
    }

    const aktifGrup = aktifGrupAnahtari(p);
    Object.keys(gruplar).forEach(function (key) {
      if (gruplar[key]) { gruplar[key].hidden = (key !== aktifGrup); }
    });

    secenekKartlariniSenkronla();
    uyariAyarla(adim1Uyari, "");
    uyariAyarla(adim2Uyari, "");
    hizliSonucButonunuGuncelle();
    canliSayaciGuncelle();
  }

  /* ==========================================================================
     BÖLÜM 4: KESİN ELEME, GERÇEK BÜTÇE ARALIĞI & ÖZGÜLLÜK MOTORU
     ========================================================================== */
  function cevaplariTopla() {
    const out = {};
    FORM_ALANLARI.forEach(function (f) {
      const ham = alanElMap[f[0]] ? alanElMap[f[0]].value : f[2];
      out[f[0]] = f[3] === "num" ? (Number(ham) || 0) : (f[3] === "trim" ? String(ham || "").trim() : ham);
    });
    return out;
  }

  function etkinMaxButce(cagri, cevap) {
    if (sanayiProfilMi(cevap.profil)) {
      if (cagri.id === "tubitak-1832") {
        if (cevap.isletmeOlcek === "mikro" || cevap.isletmeOlcek === "kucuk_kobi") { return 16000000; }
        if (cevap.isletmeOlcek === "orta_kobi") { return 26000000; }
        if (cevap.isletmeOlcek === "buyuk") { return 55000000; }
      }
      if (cagri.id === "tubitak-1833") {
        if (cevap.isletmeOlcek === "mikro" || cevap.isletmeOlcek === "kucuk_kobi" || cevap.isletmeOlcek === "orta_kobi") { return 28000000; }
        if (cevap.isletmeOlcek === "buyuk") { return 70000000; }
      }
    } else if (cagri.id === "tubitak-1833" && (cevap.profil === "akademisyen" || cevap.profil === "kamu_kurumu" || (cevap.profil === "arastirmaci" && (cevap.arastirmaciKurum === "kamu_enstitu" || cevap.arastirmaciKurum === "uni_merkez")))) {
      return 10000000;
    }
    if (cagri.id === "kosgeb-kapasite") {
      return (cevap.alan === "havacilik_savunma" || (sanayiProfilMi(cevap.profil) && cevap.firmaArgeDurum === "ihracat_yuksek_tek")) ? 30000000 : 20000000;
    }
    if (cagri.id === "kosgeb-girisimci" && cevap.profil === "girisimci" && cevap.girisimOlgunluk === "kadin_genc_yesil") {
      return 2650000;
    }
    return cagri.maxButceTL || 0;
  }

  const SOSYAL_ALANLAR = ["sosyal_bilimler", "egitim_bilimleri", "finans_ekonomi", "turizm_hizmet", "hukuk_kamu_yonetimi", "sanat_iletisim_medya"];
  const SAGLIK_ALANLAR = ["tip_saglik", "dis_hekimligi", "eczacilik_biyoteknoloji"];
  const SAGLIK_OGR_DUZEY = ["tipta_uzmanlik", "dis_uzmanlik", "eczacilik_uzmanlik"];
  const YURTDISI_DONUS_CAGRI = ["tubitak-2232", "tubitak-2236a"];
  const YURTDISI_GIDIS_CAGRI = ["tubitak-2219", "ab-msca", "tubitak-2224a", "tubitak-25xx"];
  const BIREYSEL_MEZUN_ONCELIK = ["tubitak-1812", "tubitak-1602", "tubitak-2224a", "tubitak-2224b"];
  const TEKNOKENT_ONCELIK = ["tuseb-c", "tuseb-d", "tubitak-2244"];
  const TEYDEB_SERMAYE_IDLER = ["tubitak-1501", "tubitak-1507", "tubitak-1509", "tubitak-1709"];
  const PATENT_ODAKLI_AMACLAR = ["yeni_urun", "surec_iyilestirme", "saglik_urun", "yapay_zeka", "patent_tescil", "sirket_kurma"];

  /* 1. AŞAMA: KESİN ELEME (sıfır bellek tahsili — canlı sayaç ve Adım 3 tarafından doğrudan kullanılır) */
  function cagriUygunMu(cagri, cevap) {
    const etkinProfil = cevap.profil === "teknokent_firma" ? "sanayici" : cevap.profil;
    if (etkinProfil && cagri.kimler.indexOf(etkinProfil) === -1) { return false; }

    if (cagri.sadeceSosyal && cevap.alan !== "fark_etmez" && SOSYAL_ALANLAR.indexOf(cevap.alan) === -1) { return false; }

    if (cagri.sadeceSaglik) {
      const saglikAlan = SAGLIK_ALANLAR.indexOf(cevap.alan) !== -1;
      const saglikProfil = cevap.profil === "tip_uzmani" || cevap.profil === "hastane" ||
        (cevap.profil === "ogrenci" && SAGLIK_OGR_DUZEY.indexOf(cevap.ogrenciDuzey) !== -1);
      if (!saglikAlan && cevap.amac !== "saglik_urun" && !saglikProfil && !(cevap.alan === "fark_etmez" && cevap.amac === "fark_etmez")) {
        return false;
      }
    }

    if (cevap.profil === "akademisyen" && cevap.akademikDerece) {
      if (!dereceUygunMu(cagri, cevap.akademikDerece)) { return false; }
      if (cagri.ardebTecrubeGerekli && cevap.ardebTecrube !== "evet") { return false; }
    }
    if (cevap.profil === "tip_uzmani") {
      const etkinMecburi = cevap.mecburiHizmet === "akademik_hekim" ? "tamamladi" : cevap.mecburiHizmet;
      if (cagri.uzmanlikDurumuGerekli && etkinMecburi && cagri.uzmanlikDurumuGerekli !== etkinMecburi) { return false; }
      if (cagri.doktoraIlk7YilGerekli && cevap.tipKidem === "7yil_ustu") { return false; }
      if (cagri.ardebTecrubeGerekli && cevap.tipArdeb !== "evet") { return false; }
    }
    if (cevap.profil === "arastirmaci") {
      if (cevap.arastirmaciKurum === "ozel_arge" && cagri.sadeceKamuArastirma) { return false; }
      if ((cevap.arastirmaciKurum === "kamu_enstitu" || cevap.arastirmaciKurum === "uni_merkez") && cagri.sadeceOzelArge) { return false; }
      if (cevap.arastirmaciKurum === "vakif_enstitu" && (cagri.sadeceKamuArastirma || cagri.sadeceOzelArge)) { return false; }
      if (cevap.arastirmaciDerece && !dereceUygunMu(cagri, cevap.arastirmaciDerece)) { return false; }
      if (cagri.ardebTecrubeGerekli && cevap.arastirmaciArdeb === "hayir") { return false; }
    }
    if (cevap.profil === "ogrenci") {
      if (cevap.ogrenciDuzey && cagri.ogrenciDuzeyi && cagri.ogrenciDuzeyi.length > 0 && cagri.ogrenciDuzeyi.indexOf(cevap.ogrenciDuzey) === -1) {
        return false;
      }
      if (cevap.ogrenciDurum === "lisans_1sinif" && cagri.id === "tubitak-2247c") { return false; }
    }
    if (cevap.profil === "girisimci" && cevap.sirketDurumu) {
      const sirketVar = cevap.sirketDurumu === "yeni_sirket" || cevap.sirketDurumu === "yerlesik" || cevap.sirketDurumu === "sahis_sirketi";
      if (cagri.sirketGerekli && !sirketVar) { return false; }
      if (cagri.sirketsizOlmali && sirketVar) { return false; }
      if (cagri.yeniSirketOzel && cevap.sirketDurumu !== "yeni_sirket" && cevap.sirketDurumu !== "sahis_sirketi") { return false; }
      if (cagri.id === "tubitak-1812" && cevap.girisimciEgitim === "diger") { return false; }
    }
    if (cevap.profil === "mezun_takim" && (cagri.id === "tubitak-1812" || cagri.id === "tubitak-gcip") && cevap.takimSirketlesme === "hayir") {
      return false;
    }
    if (sanayiProfilMi(cevap.profil) && cevap.isletmeOlcek && cagri.kobiSarti && cevap.isletmeOlcek === "buyuk") {
      return false;
    }
    if (kurumsalProfilMi(cevap.profil) && cevap.kurumsalDerece && !dereceUygunMu(cagri, cevap.kurumsalDerece)) {
      return false;
    }

    if (cevap.amac !== "fark_etmez" && cagri.amaclar.indexOf(cevap.amac) === -1) { return false; }
    if (cevap.destekTuru !== "fark_etmez" && cagri.destekTuru !== cevap.destekTuru) { return false; }
    if (cevap.zamanlama !== "fark_etmez" && !donemUygunMu(cagri, cevap.zamanlama)) { return false; }
    return true;
  }

  /* 2. AŞAMA: PUANLAMA (0 - 100) VE ÖZGÜLLÜK ÖNCELİĞİ */
  function cagriDegerlendir(cagri, cevap) {
    if (!cagriUygunMu(cagri, cevap)) { return null; }

    let puan = 0, oncelik = 0;
    const uygunNedenler = [], uyarilar = [];

    if (cevap.profil) { uygunNedenler.push("Başvuru profiliniz (" + (ETIKET_PROFIL[cevap.profil] || cevap.profil) + ") programa uygundur."); }
    if (cagri.doktoraIlk7YilGerekli) {
      if ((cevap.profil === "akademisyen" && cevap.akademikDerece === "doktora_7yil") ||
          (cevap.profil === "arastirmaci" && cevap.arastirmaciDerece === "doktora_7yil") ||
          (cevap.profil === "tip_uzmani" && cevap.tipKidem === "ilk_7yil")) {
        uygunNedenler.push("Doktora / uzmanlıktaki ilk 7 yıl şartını sağlıyorsunuz."); oncelik += 25;
      } else if (cevap.profil === "tip_uzmani") {
        uyarilar.push("Tıpta uzmanlık veya doktora derecesinin son 7 yıl içinde alınmış olması şartı aranır.");
      }
    }
    if (cagri.sadeceSosyal && SOSYAL_ALANLAR.indexOf(cevap.alan) !== -1) { oncelik += 22; }
    if (cagri.sadeceSaglik && (SAGLIK_ALANLAR.indexOf(cevap.alan) !== -1 || cevap.amac === "saglik_urun" || cevap.profil === "tip_uzmani")) { oncelik += 18; }
    if (cagri.uzmanlikDurumuGerekli && cevap.profil === "tip_uzmani" && cevap.mecburiHizmet) {
      uygunNedenler.push("Zorunlu hizmet / kadro statünüz programla birebir örtüşmektedir."); oncelik += 28;
    }
    if (cagri.ardebTecrubeGerekli) {
      if ((cevap.profil === "akademisyen" && cevap.ardebTecrube === "evet") ||
          (cevap.profil === "tip_uzmani" && cevap.tipArdeb === "evet") ||
          (cevap.profil === "arastirmaci" && cevap.arastirmaciArdeb === "evet")) {
        uygunNedenler.push("Önceki ARDEB/uluslararası proje yürütücülüğü şartını sağlıyorsunuz."); oncelik += 22;
      } else if (cevap.profil === "arastirmaci") {
        uyarilar.push("Başvuru için daha önce en az bir TÜBİTAK ARDEB veya uluslararası proje yürütücülüğü/alt yürütücülüğü şartı aranır.");
      }
    }

    // Akademisyen & Araştırmacı yurt dışı hareketlilik / tersine beyin göçü
    if (cevap.profil === "akademisyen" || cevap.profil === "arastirmaci") {
      const yd = cevap.profil === "akademisyen" ? cevap.yurtdisiDurum : cevap.arastirmaciYurtdisi;
      if (yd === "yurtdisi_donus" && YURTDISI_DONUS_CAGRI.indexOf(cagri.id) !== -1) {
        uygunNedenler.push("Yurt dışından Türkiye’ye dönüş durumunuz tersine beyin göçü çağrısıyla birebir örtüşmektedir."); oncelik += 28;
      } else if (yd === "yurtdisi_gidis" && YURTDISI_GIDIS_CAGRI.indexOf(cagri.id) !== -1) {
        uygunNedenler.push("Yurt dışı araştırma / dolaşım hedefiniz programla doğrudan uyumludur."); oncelik += 26;
      } else if (yd === "tr_mevcut" && YURTDISI_DONUS_CAGRI.indexOf(cagri.id) !== -1) {
        uyarilar.push("Bu program son 3 yıl içinde yurt dışında araştırma deneyimi / tersine beyin göçü şartı arar."); oncelik -= 10;
      }
    }

    // Tıp / Diş Uzmanı klinik odak
    if (cevap.profil === "tip_uzmani" && cevap.klinikOdak !== "fark_etmez") {
      if (cevap.klinikOdak === "temel_klinik" && ["tuseb-a4u", "tuseb-a4um", "tuseb-a4a", "tuseb-b", "tubitak-1001"].indexOf(cagri.id) !== -1) {
        uygunNedenler.push("Klinik araştırma / tanı-tedavi odağınız programla doğrudan örtüşmektedir."); oncelik += 18;
      } else if (cevap.klinikOdak === "urun_cihaz_ilac" && ["tuseb-c", "tuseb-d", "tubitak-1003", "tubitak-1005"].indexOf(cagri.id) !== -1) {
        uygunNedenler.push("Tıbbi cihaz, ilaç veya aşı ürünleştirme hedefiniz yüksek önceliklidir."); oncelik += 24;
      } else if (cevap.klinikOdak === "uluslararasi_hekim" && ["tubitak-2219", "tubitak-2224a", "ab-ufuk-avrupa", "ab-msca", "ab-cost"].indexOf(cagri.id) !== -1) {
        uygunNedenler.push("Yurt dışı klinik araştırma / uluslararası kongre hedefinizle uyumludur."); oncelik += 22;
      }
    }

    // Araştırmacı kurum yapısı
    if (cevap.profil === "arastirmaci") {
      if (cevap.arastirmaciKurum === "ozel_arge" && (cagri.sadeceOzelArge || cagri.ozelArgeUygun)) {
        uygunNedenler.push("Özel sektör Ar-Ge / Tasarım Merkezi araştırmacısı olarak programa uygunsunuz."); oncelik += 18;
      } else if (cevap.arastirmaciKurum === "uni_merkez" && ["tubitak-1004", "tubitak-1505", "tubitak-1001", "tuseb-b", "tuseb-c"].indexOf(cagri.id) !== -1) {
        uygunNedenler.push("Üniversite uygulama ve araştırma merkezi yapınız programla güçlü uyum sağlar."); oncelik += 14;
      } else if (cevap.arastirmaciKurum === "vakif_enstitu" && cagri.kategori === "G") {
        uygunNedenler.push("Bağımsız / vakıf araştırma enstitüleri uluslararası ve AB çağrılarına doğrudan katılabilir."); oncelik += 18;
      }
    }

    // Öğrenci akademik aşama, ortaklık ve danışman
    if (cevap.profil === "ogrenci") {
      if (cevap.ogrenciDurum === "tez_asama" && ["tubitak-2214a", "tubitak-1002a", "tuseb-a2", "tuseb-a3"].indexOf(cagri.id) !== -1) {
        uygunNedenler.push("Tez / yeterlik sonrası aşamanız bu çağrıyla birebir örtüşmektedir."); oncelik += 20;
      } else if (cevap.ogrenciDurum === "calisiyor") {
        if (cagri.id === "tubitak-2210" || cagri.id === "tubitak-2211") {
          uyarilar.push("Sigortalı çalışan öğrenciler için kısmi burs tutarı (2210: 4.750–6.000 TL/ay | 2211: 7.500 TL/ay) uygulanır.");
        } else if (cagri.id === "tubitak-2244") {
          uygunNedenler.push("Sanayide çalışma/istihdam yapınız 2244 Sanayi Doktorası ile uyumludur."); oncelik += 20;
        }
      }
      if (cagri.sanayiOrtakGerekli) {
        if (cevap.sanayiOrtak === "evet") { uygunNedenler.push("Sanayi/sektör ortağı şartını sağlıyorsunuz."); oncelik += 25; }
        else if (cevap.sanayiOrtak === "hayir") { uyarilar.push("Bu programda sanayi/sektör ortağı ve sanayi danışmanı zorunludur."); oncelik -= 15; }
      }
      if (cevap.sanayiOrtak === "teknokent_girisim" && ["tubitak-1812", "tubitak-gcip", "teknofest"].indexOf(cagri.id) !== -1) {
        uygunNedenler.push("Teknokent / girişim ekibi yapınız programla doğrudan örtüşmektedir."); oncelik += 20;
      }
      if (cagri.danismanGerekli && cevap.danismanHazir === "hayir") {
        uyarilar.push("Başvuru öncesinde doktoralı bir akademik danışman belirlemeniz gerekmektedir."); oncelik -= 10;
      } else if (cagri.danismanGerekli && cevap.danismanHazir === "araniyor") {
        uyarilar.push("Samsun-TTO Ar-Ge Birimi üzerinden doktoralı akademik danışman eşleştirmesi talep edebilirsiniz.");
      } else if (!cagri.danismanGerekli && cevap.danismanHazir === "hayir") {
        uygunNedenler.push("Akademik danışman zorunluluğu olmadan bağımsız başvurabilirsiniz."); oncelik += 12;
      }
    }

    // Girişimci statü, eğitim, olgunluk (TRL) ve kuluçka
    if (cevap.profil === "girisimci") {
      if ((cevap.sirketDurumu === "yeni_sirket" || cevap.sirketDurumu === "sahis_sirketi") && cagri.yeniSirketOzel) {
        uygunNedenler.push("0–3 yıllık girişimci işletme statünüz KOSGEB Girişimci (İş Geliştirme) programına birebir uygundur."); oncelik += 30;
      }
      if (cevap.sirketDurumu === "sahis_sirketi" && TEYDEB_SERMAYE_IDLER.indexOf(cagri.id) !== -1) {
        uyarilar.push("TÜBİTAK TEYDEB çağrıları sermaye şirketi (Ltd./A.Ş.) şartı arar; şahıs işletmesi için şirket türü dönüşümü gerekir."); oncelik -= 10;
      }
      if (cevap.sirketDurumu === "yerlesik" && cagri.kurum === "KOSGEB" && !cagri.yeniSirketOzel) {
        uygunNedenler.push("Yerleşik KOBİ yapınız bu KOSGEB ölçeklendirme/dönüşüm programına uygundur."); oncelik += 14;
      }
      if (cagri.sirketsizOlmali) { oncelik += 25; }
      if (cevap.girisimciEgitim === "akademisyen_girisim" && ["tubitak-1812", "tubitak-1602", "ab-eic"].indexOf(cagri.id) !== -1) {
        uygunNedenler.push("Akademik spin-off / doktoralı kurucu profiliniz program için yüksek önceliklidir."); oncelik += 16;
      }
      if (cevap.girisimOlgunluk === "fikir_prototip" && ["tubitak-1812", "tubitak-gcip", "tubitak-1507"].indexOf(cagri.id) !== -1) {
        uygunNedenler.push("Erken aşama fikir / prototip (TRL 1–4) olgunluğunuz programla birebir örtüşmektedir."); oncelik += 18;
      } else if (cevap.girisimOlgunluk === "mvp_ticarilesme" && ["kosgeb-girisimci", "tubitak-1501", "ab-eic", "kosgeb-kapasite"].indexOf(cagri.id) !== -1) {
        uygunNedenler.push("Çalışan ürün / ölçeklenme (TRL 5–7) aşamanız programla uyumludur."); oncelik += 18;
      } else if (cevap.girisimOlgunluk === "kadin_genc_yesil") {
        if (cagri.id === "kosgeb-girisimci") {
          uygunNedenler.push("Kadın / Genç girişimci statüsünde KOSGEB üst limitine +150.000 TL ek destek uygulanır."); oncelik += 24;
        } else if (cagri.id === "tubitak-gcip") {
          uygunNedenler.push("Kadın girişimci ve temiz teknoloji odağınız GCIP Türkiye ile birebir örtüşmektedir."); oncelik += 26;
        }
      }
      if (cevap.girisimKulucka === "evet" && ["tubitak-1812", "tuseb-c", "tuseb-d", "tubitak-1507"].indexOf(cagri.id) !== -1) {
        uygunNedenler.push("Teknokent / kuluçka veya BİGG Uygulayıcı Kuruluş desteğiniz başvuru hazırlığınızı güçlendirir."); oncelik += 12;
      } else if (cevap.girisimKulucka === "hayir" && cagri.id === "tubitak-1812") {
        uyarilar.push("1812 BiGG başvuruları yetkili bir BİGG Uygulayıcı Kuruluşu (Samsun-TTO / Teknokent) üzerinden yapılır.");
      }
    }

    // Mezun / Yarışma Takımı
    if (cevap.profil === "mezun_takim") {
      if (cevap.takimSekli === "yarisma_takimi" && (cagri.id === "teknofest" || cagri.id === "tubitak-4001")) {
        uygunNedenler.push("Yarışma takımı yapınız bu programla birebir örtüşmektedir."); oncelik += 24;
      } else if (cevap.takimSekli === "uluslararasi_takim" && (cagri.id === "tubitak-4001" || cagri.id === "teknofest")) {
        uygunNedenler.push("Uluslararası yarışma takımınız 4001-B (245.000 TL) desteğiyle birebir örtüşmektedir."); oncelik += (cagri.id === "tubitak-4001" ? 28 : 18);
      } else if (cevap.takimSekli === "bireysel_mezun" && BIREYSEL_MEZUN_ONCELIK.indexOf(cagri.id) !== -1) {
        uygunNedenler.push("Bireysel üniversite mezunu statünüz için yüksek öncelikli programdır."); oncelik += 20;
      } else if (cevap.takimSekli === "buluscu_ekip" && (cagri.id === "tubitak-1602" || cagri.id === "tubitak-1812")) {
        uygunNedenler.push("Buluşçu / patent odaklı mezun ekibiniz için doğrudan öncelikli programdır."); oncelik += (cagri.id === "tubitak-1602" ? 28 : 20);
      }
      if (cevap.takimSirketlesme === "yesil_girisim" && (cagri.id === "tubitak-gcip" || cagri.id === "tubitak-1812")) {
        uygunNedenler.push("Temiz teknoloji şirketleşme hedefiniz GCIP Türkiye ve 1812 BiGG ile birebir örtüşmektedir."); oncelik += (cagri.id === "tubitak-gcip" ? 28 : 18);
      }
      if (cevap.takimKapsam === "ulusal" && ["teknofest", "tubitak-4001", "tubitak-2224b"].indexOf(cagri.id) !== -1) {
        oncelik += 16;
      } else if (cevap.takimKapsam === "uluslararasi" && ["tubitak-4001", "tubitak-2224a", "tubitak-gcip"].indexOf(cagri.id) !== -1) {
        uygunNedenler.push("Uluslararası (yurt dışı) yarışma / etkinlik kapsamınız programla uyumludur."); oncelik += 20;
      }
    }

    // Akademisyen YDS 60-64 vs 65+ ayrımı
    if (cagri.yabanciDilGerekli && cevap.profil === "akademisyen") {
      if (cevap.yabanciDil === "hayir") {
        uyarilar.push(cagri.kod + " yurt dışı desteği için yabancı dil (YDS/YÖKDİL) ve yayın şartı aranmaktadır.");
      } else if (cevap.yabanciDil === "yds_60") {
        if (cagri.id === "tubitak-2224a") { uygunNedenler.push("YDS 60+ barajınız 2224-A yurt dışı bildiri desteği için yeterlidir."); oncelik += 12; }
        else { uyarilar.push(cagri.kod + " yurt dışı bursu için YDS/YÖKDİL 65+ (veya eşdeğeri) yabancı dil puanı aranmaktadır."); }
      } else if (cevap.yabanciDil === "evet") {
        uygunNedenler.push("Yabancı dil (YDS 65+) ve yayın yeterliliğiniz yurt dışı çağrı şartıyla uyumludur."); oncelik += 12;
      }
    }

    // Sanayici & Teknokent Firması: Ar-Ge geçmişi, ortaklık, KOSGEB ve dönüşüm ekseni
    if (sanayiProfilMi(cevap.profil)) {
      if (cagri.kosgebSarti && cevap.kosgebKayit === "hayir") {
        uyarilar.push("Başvuru öncesinde KOSGEB veri tabanına aktif işletme kaydı yapılmalıdır.");
      }
      if (cevap.siparisOrtak === "evet" && cagri.id === "tubitak-1707") {
        uygunNedenler.push("Müşteri–Tedarikçi sipariş ortaklığı yapınız 1707 ile birebir örtüşmektedir."); oncelik += 25;
      } else if (cevap.siparisOrtak === "uni_ortak" && ["tubitak-1505", "tubitak-2244", "tubitak-1711", "tubitak-1833"].indexOf(cagri.id) !== -1) {
        uygunNedenler.push("Üniversite / akademisyen iş birliği planınız programla doğrudan örtüşmektedir."); oncelik += 22;
      }
      if (cevap.firmaArgeDurum === "ilk_arge" && (cagri.id === "tubitak-1507" || cagri.id === "tubitak-1501")) {
        uygunNedenler.push("İlk Ar-Ge başvurularında %75 hibe oranı ve KOBİ başlangıç avantajından yararlanabilirsiniz."); oncelik += (cagri.id === "tubitak-1507" ? 24 : 20);
      } else if (cevap.firmaArgeDurum === "arge_merkezi" && ["tubitak-1511", "tubitak-1711", "tubitak-1833", "tubitak-2244", "ab-ufuk-avrupa"].indexOf(cagri.id) !== -1) {
        uygunNedenler.push("Bakanlık onaylı Ar-Ge / Tasarım Merkezi statünüz bu çağrıda yüksek avantaj sağlar."); oncelik += 20;
      } else if (cevap.firmaArgeDurum === "ihracat_yuksek_tek" && ["kosgeb-kuresel", "kosgeb-kapasite", "tubitak-1509", "tubitak-1709", "ab-eic"].indexOf(cagri.id) !== -1) {
        uygunNedenler.push("Yüksek teknoloji / ihracat / EYDEP firma statünüz programla birebir örtüşmektedir."); oncelik += 24;
      }
      if (cevap.sanayiEksen === "yesil_karbon" && ["tubitak-1832", "tubitak-1833", "kosgeb-yesil-sanayi", "tubitak-gcip"].indexOf(cagri.id) !== -1) {
        uygunNedenler.push("Yeşil dönüşüm / karbon azaltımı ekseniniz çağrıyla birebir uyumludur."); oncelik += 24;
      } else if (cevap.sanayiEksen === "dijital_yz" && ["tubitak-1711", "kosgeb-dijital", "ab-dijital-avrupa"].indexOf(cagri.id) !== -1) {
        uygunNedenler.push("Dijital dönüşüm / ERP / yapay zekâ ekseniniz çağrıyla birebir uyumludur."); oncelik += 24;
      } else if (cevap.sanayiEksen === "ihracat_uluslararasi" && ["tubitak-1509", "tubitak-1709", "kosgeb-kuresel", "ab-eic", "ab-ufuk-avrupa"].indexOf(cagri.id) !== -1) {
        uygunNedenler.push("Yurt dışı ortaklık / küresel ihracat ölçeklenme ekseninizle uyumludur."); oncelik += 24;
      }
    }
    if ((cevap.profil === "teknokent_firma" || (cevap.profil === "sanayici" && cevap.ekosistem === "teknokent")) && TEKNOKENT_ONCELIK.indexOf(cagri.id) !== -1) {
      uygunNedenler.push("Teknokent / Kuluçka firması olarak yürütücü/ortak başvurusuna uygunsunuz."); oncelik += 20;
    }

    // Kurumsal (Kamu, Belediye, Hastane, STK/TSO): rol ve faaliyet odağı
    if (kurumsalProfilMi(cevap.profil)) {
      if (cevap.kurumsalRol === "musteri_kamu" && (cagri.id === "tubitak-1007" || cagri.id === "tubitak-1505")) {
        uygunNedenler.push("Müşteri Kurum rolünüz TÜBİTAK 1007 KAMAG / 1505 modeliyle birebir örtüşmektedir."); oncelik += (cagri.id === "tubitak-1007" ? 28 : 16);
      } else if (cevap.kurumsalRol === "paydas_ortak" && ["ab-ufuk-avrupa", "ab-dijital-avrupa", "tubitak-1004", "tubitak-1503", "tubitak-1833", "ab-cost"].indexOf(cagri.id) !== -1) {
        uygunNedenler.push("Paydaş / konsorsiyum ortağı rolünüz bu çok ortaklı çağrıyla uyumludur."); oncelik += 20;
      } else if (cevap.kurumsalRol === "yurutucu" && ["oka-destek", "tubitak-4004", "tubitak-4007", "tubitak-1503", "tuseb-b", "tuseb-c"].indexOf(cagri.id) !== -1) {
        oncelik += 12;
      }
      if (cevap.kurumsalFaaliyet === "kamu_arge_saglik" && ["tubitak-1007", "tubitak-1003", "tubitak-1004", "tuseb-a4a", "tuseb-b", "tuseb-c", "tuseb-d"].indexOf(cagri.id) !== -1) {
        uygunNedenler.push("Kamu Ar-Ge / klinik ve sağlık altyapısı faaliyet odağınızla uyumludur."); oncelik += 22;
      } else if (cevap.kurumsalFaaliyet === "bilim_toplum" && cagri.kategori === "E") {
        uygunNedenler.push("Bilim ve Toplum (4004–4009) faaliyet odağınız çağrıyla birebir örtüşmektedir."); oncelik += 24;
      } else if (cevap.kurumsalFaaliyet === "bolgesel_etkinlik" && ["oka-destek", "tubitak-1503", "tubitak-2223b", "tubitak-2223c", "ab-cost", "ab-ufuk-avrupa"].indexOf(cagri.id) !== -1) {
        uygunNedenler.push("Bölgesel kalkınma (TR83) / proje pazarı / uluslararası ağ odağınızla uyumludur."); oncelik += 22;
      }
    }

    // Amaç (+30), Alan (+20), İş birliği (+20)
    if (cevap.amac === "fark_etmez" || cagri.amaclar.indexOf(cevap.amac) !== -1) {
      puan += 30;
      if (cevap.amac !== "fark_etmez") {
        uygunNedenler.push("Seçtiğiniz hedef (" + ETIKET_AMAC[cevap.amac] + ") programın kapsamıyla örtüşüyor.");
        if (cagri.amaclar[0] === cevap.amac) { oncelik += 25; }
      }
    }
    if (cevap.alan === "fark_etmez" || cagri.alanlar.indexOf("tumu") !== -1 || cagri.alanlar.indexOf(cevap.alan) !== -1) {
      puan += 20;
      if (cevap.alan !== "fark_etmez") {
        uygunNedenler.push("Çalışma alanınız (" + ETIKET_ALAN[cevap.alan] + ") kapsamla uyumludur.");
        if (cagri.alanlar.indexOf("tumu") === -1) { oncelik += 10; }
      }
    } else {
      uyarilar.push("Çalışma alanınız bu çağrının öncelikli disiplinleri dışında kalabilir.");
    }
    if (cevap.isbirligi === "fark_etmez" || cagri.isbirligi.indexOf(cevap.isbirligi) !== -1) {
      puan += 20;
      if (cevap.isbirligi !== "fark_etmez") {
        uygunNedenler.push("Ortaklık yapınız (" + ETIKET_ISBIRLIGI[cevap.isbirligi] + ") programa uygundur.");
        if (cagri.isbirligi[0] === cevap.isbirligi) { oncelik += 8; }
      }
    } else {
      uyarilar.push("Bu program farklı bir ortaklık veya konsorsiyum yapısı gerektirebilir.");
    }

    // Gerçek Bütçe Aralığı (+15 tam / +10 kısmi bant) & Süre (+15)
    const maxButce = etkinMaxButce(cagri, cevap);
    const aralik = BUTCE_ARALIKLARI[cevap.butceTL] || { min: 0, max: cevap.butceTL };
    if (cevap.butceTL === 0 || cagri.ustLimitsiz || maxButce === 0) {
      puan += 15;
    } else if (maxButce >= aralik.max) {
      puan += 15;
      uygunNedenler.push("Bütçe aralığınız program üst limiti (" + tlFormatla(maxButce) + ") içindedir.");
    } else if (maxButce >= aralik.min) {
      puan += 10;
      uygunNedenler.push("Program üst limiti (" + tlFormatla(maxButce) + ") seçtiğiniz bütçe bandının alt-orta kesimine uygundur.");
    } else {
      uyarilar.push("Seçtiğiniz bütçe aralığı bu çağrının " + tlFormatla(maxButce) + " üst limitini aşıyor.");
    }

    if (cevap.sureAy === 0 || !cagri.maxSureAy) {
      puan += 15;
    } else if (cevap.sureAy <= cagri.maxSureAy) {
      puan += 15;
      uygunNedenler.push("Hedeflediğiniz süre, program süresi (" + cagri.sureMetin + ") ile uyumludur.");
      if (cevap.sureAy === 1 && cagri.maxSureAy === 1) { oncelik += 15; }
    } else {
      uyarilar.push("Hedeflediğiniz süre, bu programın azami süresini (" + cagri.sureMetin + ") aşıyor.");
    }

    if (cagri.surekliAcik) { oncelik += 5; }

    // Önbellekli ve şapka-normalize anahtar kelime eşleşmesi (+10 bonus, tavan 100)
    if (cevap.ozet.length >= 3 && cagri._kucukAnahtarlar.length > 0) {
      const kucukOzet = trNormalize(cevap.ozet);
      const eslesen = cagri._kucukAnahtarlar.filter(function (k) { return kucukOzet.indexOf(k.kucuk) !== -1; }).map(function (k) { return k.ham; });
      if (eslesen.length > 0) {
        puan = Math.min(100, puan + 10);
        oncelik += eslesen.length * 15;
        uygunNedenler.push("Proje özetinizdeki kavramlarla eşleşme bulundu: " + eslesen.join(", ") + ".");
      }
    }

    return { cagri: cagri, puan: puan, oncelik: oncelik, etkinButce: maxButce, uygunNedenler: uygunNedenler, uyarilar: uyarilar };
  }

  function eslesenleriHesapla(cevap) {
    return TTO_CAGRILAR
      .map(function (c) { return cagriDegerlendir(c, cevap); })
      .filter(Boolean)
      .sort(puanKarsilastir);
  }

  function canliSayaciGuncelle() {
    if (!canliSayiEl) { return; }
    const cevap = cevaplariTopla();
    let adet = 0;
    for (let i = 0; i < TTO_CAGRILAR.length; i++) {
      if (cagriUygunMu(TTO_CAGRILAR[i], cevap)) { adet++; }
    }
    canliSayiEl.textContent = String(adet);
    if (hizliSonucBtn) { hizliSonucBtn.textContent = "Sonuçları Şimdi Gör (" + adet + ")"; }
    if (bulBtn) { bulBtn.textContent = "Uygun Programları Göster (" + adet + ")"; }
  }

  /* ==========================================================================
     TEK KAYNAKLI PROFİL ÖZETİ, E-POSTA METNİ & PANO KOPYALAMA
     ========================================================================== */
  function profilOzetSatirlari(cevap, eposta) {
    const satirlar = [];
    const ekle = function (eEt, cEt, eVal, cVal) {
      const val = eposta ? eVal : (cVal !== undefined ? cVal : eVal);
      if (val) { satirlar.push([eposta ? eEt : cEt, val]); }
    };

    if (cevap.profil === "akademisyen") {
      if (cevap.akademikDerece) { ekle("Akademik Derece", "Derece", ETIKET_DERECE[cevap.akademikDerece] || cevap.akademikDerece); }
      if (cevap.ardebTecrube === "evet") { ekle("ARDEB / COST Yürütücülük Tecrübesi", "ARDEB", "Yürütücü"); }
      else if (cevap.ardebTecrube === "arastirmaci") { ekle("ARDEB / COST Tecrübesi", "ARDEB", "Araştırmacı / Bursiyer"); }
      if (cevap.yabanciDil !== "fark_etmez") {
        const ydMetin = cevap.yabanciDil === "evet" ? "YDS 65+ Hazır" : (cevap.yabanciDil === "yds_60" ? "YDS 60–64" : "Henüz yok");
        ekle("Yabancı Dil & Yayın Şartı", "Yabancı Dil", ydMetin);
      }
      if (ETIKET_YURTDISI[cevap.yurtdisiDurum]) { ekle("Yurt Dışı Hareketlilik", "Hareketlilik", ETIKET_YURTDISI[cevap.yurtdisiDurum]); }
    } else if (cevap.profil === "tip_uzmani") {
      if (cevap.mecburiHizmet) {
        const mh = cevap.mecburiHizmet === "tamamladi" ? "Tamamladı" : (cevap.mecburiHizmet === "akademik_hekim" ? "Üniversite Kadrosu" : "Devam ediyor");
        ekle("Mecburi Hizmet / Kadro", "Kadro", mh);
      }
      if (cevap.tipKidem !== "fark_etmez") { ekle("Uzmanlık Kıdemi", "Kıdem", cevap.tipKidem === "ilk_7yil" ? "Son 7 Yıl" : "7+ Yıl"); }
      if (ETIKET_KLINIK_ODAK[cevap.klinikOdak]) { ekle("Klinik Odak", "Odak", ETIKET_KLINIK_ODAK[cevap.klinikOdak]); }
      if (cevap.tipArdeb === "evet") { ekle("ARDEB / Uluslararası Yürütücülük", "ARDEB", "Yürütücü"); }
      else if (cevap.tipArdeb === "arastirmaci") { ekle("ARDEB Tecrübesi", "ARDEB", "Araştırmacı"); }
    } else if (cevap.profil === "arastirmaci") {
      if (cevap.arastirmaciDerece) { ekle("Eğitim Derecesi", "Derece", ETIKET_DERECE[cevap.arastirmaciDerece] || cevap.arastirmaciDerece); }
      if (cevap.arastirmaciKurum) { ekle("Araştırma Yapısı", "Kurum", ETIKET_ARASTIRMACI_KURUM[cevap.arastirmaciKurum] || cevap.arastirmaciKurum); }
      if (cevap.arastirmaciArdeb !== "fark_etmez") { ekle("ARDEB Yürütücülük", "ARDEB", cevap.arastirmaciArdeb === "evet" ? "Var" : "Yok"); }
      if (ETIKET_YURTDISI[cevap.arastirmaciYurtdisi]) { ekle("Yurt Dışı Hareketlilik", "Hareketlilik", ETIKET_YURTDISI[cevap.arastirmaciYurtdisi]); }
    } else if (cevap.profil === "ogrenci") {
      if (cevap.ogrenciDuzey) { ekle("Öğrenci Düzeyi", "Düzey", ETIKET_OGRENCI[cevap.ogrenciDuzey] || cevap.ogrenciDuzey); }
      if (ETIKET_OGRENCI_DURUM[cevap.ogrenciDurum]) { ekle("Akademik / Çalışma Durumu", "Aşama", ETIKET_OGRENCI_DURUM[cevap.ogrenciDurum]); }
      if (cevap.sanayiOrtak !== "fark_etmez") {
        const so = cevap.sanayiOrtak === "evet" ? "Sanayi Ortağı Var" : (cevap.sanayiOrtak === "teknokent_girisim" ? "Teknokent / Girişim Ekibi" : "Yalnızca Akademik");
        ekle("Sanayi / Girişim Ortaklığı", "Ortak", so);
      }
      if (eposta || cevap.danismanHazir !== "evet") {
        const dh = cevap.danismanHazir === "evet" ? "Hazır" : (cevap.danismanHazir === "araniyor" ? "TTO Yönlendirmesi İstiyor" : "Danışmansız / Bağımsız");
        ekle("Akademik Danışman", "Danışman", dh);
      }
    } else if (cevap.profil === "girisimci") {
      if (cevap.sirketDurumu) { ekle("Şirket Durumu", "Şirket", ETIKET_SIRKET[cevap.sirketDurumu] || cevap.sirketDurumu); }
      if (cevap.girisimciEgitim === "akademisyen_girisim") { ekle("Kurucu Profili", "Kurucu", "Akademisyen / Spin-off"); }
      if (ETIKET_GIRISIM_OLGUNLUK[cevap.girisimOlgunluk]) { ekle("Olgunluk / Özel Statü", "Aşama", ETIKET_GIRISIM_OLGUNLUK[cevap.girisimOlgunluk]); }
      if (cevap.girisimKulucka !== "fark_etmez") { ekle("Kuluçka / BİGG Desteği", "Kuluçka", cevap.girisimKulucka === "evet" ? "Var" : "TTO Desteği İstiyor"); }
    } else if (cevap.profil === "mezun_takim") {
      if (cevap.takimSekli) { ekle("Başvuru Şekli", "Başvuru", ETIKET_TAKIM[cevap.takimSekli] || cevap.takimSekli); }
      if (eposta || cevap.takimSirketlesme !== "hayir") {
        const ts = cevap.takimSirketlesme === "yesil_girisim" ? "Temiz Teknoloji Girişimi" : (cevap.takimSirketlesme === "evet" ? "Evet" : "Hayır");
        ekle("Şirketleşme Hedefi", "Şirketleşme", ts);
      }
      if (cevap.takimKapsam !== "fark_etmez") { ekle("Yarışma / Etkinlik Kapsamı", "Kapsam", cevap.takimKapsam === "ulusal" ? "Ulusal" : "Uluslararası"); }
    } else if (sanayiProfilMi(cevap.profil)) {
      if (cevap.isletmeOlcek) { ekle("İşletme Ölçeği", "Ölçek", ETIKET_OLCEK[cevap.isletmeOlcek] || cevap.isletmeOlcek); }
      if (ETIKET_FIRMA_ARGE[cevap.firmaArgeDurum]) { ekle("Ar-Ge Statüsü", "Ar-Ge", ETIKET_FIRMA_ARGE[cevap.firmaArgeDurum]); }
      if (cevap.siparisOrtak === "evet") { ekle("İş Birliği Modeli", "Ortaklık", "Müşteri–Tedarikçi (1707)"); }
      else if (cevap.siparisOrtak === "uni_ortak") { ekle("İş Birliği Modeli", "Ortaklık", "Üniversite Ortaklığı"); }
      if (cevap.kosgebKayit !== "fark_etmez") { ekle("KOSGEB Aktif Kayıt", "KOSGEB", cevap.kosgebKayit === "evet" ? "Kayıtlı" : "Kayıtsız"); }
      if (ETIKET_SANAYI_EKSEN[cevap.sanayiEksen]) { ekle("Dönüşüm Ekseni", "Eksen", ETIKET_SANAYI_EKSEN[cevap.sanayiEksen]); }
    } else if (kurumsalProfilMi(cevap.profil)) {
      if (cevap.kurumsalDerece) { ekle("Yürütücü Eğitim Derecesi", "Yürütücü", ETIKET_DERECE[cevap.kurumsalDerece] || cevap.kurumsalDerece); }
      if (ETIKET_KURUMSAL_ROL[cevap.kurumsalRol]) { ekle("Kurumsal Rol", "Rol", ETIKET_KURUMSAL_ROL[cevap.kurumsalRol]); }
      if (ETIKET_KURUMSAL_FAALIYET[cevap.kurumsalFaaliyet]) { ekle("Faaliyet Odağı", "Odağı", ETIKET_KURUMSAL_FAALIYET[cevap.kurumsalFaaliyet]); }
    }
    return satirlar;
  }

  function basvuruMetniOlustur(cagri, cevap) {
    const birim = TTO_BIRIMLER[cagri.ttoBirimi] || TTO_BIRIMLER.arge;
    const butceEtiket = (BUTCE_ARALIKLARI[cevap.butceTL] && BUTCE_ARALIKLARI[cevap.butceTL].etiket) || tlFormatla(cevap.butceTL);
    const satirlar = [
      "Merhaba " + TTO_ILETISIM.kurumAdi + " Ekibi,", "",
      "Samsun-TTO Proje Destek Yönlendiricisi üzerinden aşağıdaki program için ön değerlendirme ve başvuru danışmanlığı talep ediyorum:", "",
      "- Önerilen Program: " + cagriBaslikMetni(cagri),
      "- İlgili TTO Birimi: " + birim.ad,
      "- Başvuru Dönemi: " + cagri.basvuruDonemi,
      "- Başvuru Profili: " + (ETIKET_PROFIL[cevap.profil] || cevap.profil)
    ];
    profilOzetSatirlari(cevap, true).forEach(function (kv) { satirlar.push("- " + kv[0] + ": " + kv[1]); });
    satirlar.push(
      "- Proje Hedefi: " + (ETIKET_AMAC[cevap.amac] || cevap.amac),
      "- Çalışma Alanı: " + (ETIKET_ALAN[cevap.alan] || cevap.alan),
      "- Ortaklık Yapısı: " + (ETIKET_ISBIRLIGI[cevap.isbirligi] || cevap.isbirligi),
      "- Tahmini Bütçe: " + butceEtiket,
      "- Hedeflenen Süre: " + (cevap.sureAy > 0 ? (cevap.sureAy === 1 ? "1–7 gün (Etkinlik)" : cevap.sureAy + " ay") : "Fark etmez")
    );
    if (cevap.destekTuru !== "fark_etmez") { satirlar.push("- Destek Türü: " + (ETIKET_DESTEK_TURU[cevap.destekTuru] || cevap.destekTuru)); }
    if (cevap.zamanlama !== "fark_etmez") { satirlar.push("- Başvuru Zamanı: " + (ETIKET_ZAMANLAMA[cevap.zamanlama] || cevap.zamanlama)); }
    if (cevap.ozet) { satirlar.push("", "Kısa Proje Özeti:", cevap.ozet); }
    satirlar.push("", "Ad Soyad / Birim veya Firma / Telefon: ");
    return satirlar.join("\n");
  }

  function metniPanoyaKopyala(metin, metinEl) {
    const yedek = function () { window.prompt("Başvuru özetini kopyalamak için Ctrl+C yapınız:", metin); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(metin).then(function () {
        const eski = metinEl.textContent;
        metinEl.textContent = "Başvuru Özeti Kopyalandı!";
        setTimeout(function () { metinEl.textContent = eski; }, 2000);
      }).catch(yedek);
    } else {
      yedek();
    }
  }

  /* ==========================================================================
     BÖLÜM 5: SONUÇ EKRANI, DİNAMİK KATEGORİ SAYILARI & KARŞILAŞTIRMA
     ========================================================================== */
  function secimOzetiCiz(cevap) {
    const cipler = [];
    const ekle = function (et, val) { if (val) { cipler.push([et, val]); } };
    if (cevap.profil) { ekle("Profil", ETIKET_PROFIL[cevap.profil] || cevap.profil); }
    profilOzetSatirlari(cevap, false).forEach(function (kv) { ekle(kv[0], kv[1]); });
    if (cevap.amac !== "fark_etmez") { ekle("Hedef", ETIKET_AMAC[cevap.amac]); }
    if (cevap.alan !== "fark_etmez") { ekle("Alan", ETIKET_ALAN[cevap.alan]); }
    if (cevap.isbirligi !== "fark_etmez") { ekle("Ortaklık", ETIKET_ISBIRLIGI[cevap.isbirligi]); }
    if (cevap.butceTL > 0) { ekle("Bütçe", (BUTCE_ARALIKLARI[cevap.butceTL] && BUTCE_ARALIKLARI[cevap.butceTL].etiket) || tlFormatla(cevap.butceTL)); }
    if (cevap.sureAy > 0) { ekle("Süre", cevap.sureAy === 1 ? "1–7 gün" : cevap.sureAy + " ay"); }
    if (cevap.destekTuru !== "fark_etmez") { ekle("Destek Türü", ETIKET_DESTEK_TURU[cevap.destekTuru]); }
    if (cevap.zamanlama !== "fark_etmez") { ekle("Dönem", ETIKET_ZAMANLAMA[cevap.zamanlama]); }

    parcaIleDoldur(secimOzetiEl, function (hedef) {
      cipler.forEach(function (kv) {
        hedef.appendChild(elOlustur("span", { cls: "tto-secim-cip" }, [
          elOlustur("strong", { text: kv[0] + ": " }),
          kv[1]
        ]));
      });
    });
  }

  function sonucKategorileriniGuncelle(eslesenler) {
    if (!sonucKategoriSecim || !sonucKategoriSecim.options) { return; }
    const sayilar = {};
    eslesenler.forEach(function (item) { sayilar[item.cagri.kategori] = (sayilar[item.cagri.kategori] || 0) + 1; });
    for (let i = 0; i < sonucKategoriSecim.options.length; i++) {
      const opt = sonucKategoriSecim.options[i];
      if (opt.value === "tumu") {
        opt.textContent = "Tüm Eşleşen Kategoriler (" + eslesenler.length + ")";
        opt.disabled = false;
      } else {
        const adet = sayilar[opt.value] || 0;
        opt.textContent = (KATEGORI_ADLARI[opt.value] || opt.value) + " (" + adet + ")";
        opt.disabled = (adet === 0);
      }
    }
  }

  function bilgiNotlariniCiz(cevap, gorunenler) {
    bilgiNotlari.textContent = "";
    if (gorunenler.some(function (x) { return x.cagri.uluslararasiKonsorsiyum; }) &&
        (cevap.amac === "uluslararasi_konsorsiyum" || cevap.isbirligi === "uluslararasi_konsorsiyum" || cevap.isbirligi === "uluslararasi_ikili")) {
      bilgiNotlari.appendChild(elOlustur("blockquote", null, [
        elOlustur("p", null, [
          elOlustur("strong", { text: "TTO Bilgi Notu — Uluslararası Konsorsiyum Mantığı: " }),
          "Ufuk Avrupa gibi uluslararası çağrılara tek başınıza başvuramazsınız; genellikle en az 3 farklı ülkeden 3 bağımsız kuruluşun (üniversite + teknoloji şirketi + kamu/belediye gibi birbirini tamamlayan ortaklar) yer aldığı bir konsorsiyum kurulmalıdır. Ortak bulma sürecinde Samsun-TTO Ar-Ge Birimi destek sağlamaktadır."
        ])
      ]));
    }
    if (PATENT_ODAKLI_AMACLAR.indexOf(cevap.amac) !== -1) {
      bilgiNotlari.appendChild(elOlustur("blockquote", null, [
        elOlustur("p", null, [
          elOlustur("strong", { text: "Samsun-TTO FSMH / Patent Hatırlatması: " }),
          "Yeni bir ürün, yazılım veya teknik buluş geliştiriyorsanız, projenizi yayınlamadan önce hak kaybı yaşamamak için ",
          disLink(TTO_BIRIMLER.fsmh.url, "Samsun-TTO FSMH Birimi"),
          " ile görüşebilir veya ",
          disLink(TTO_ILETISIM.bulusBildirimFormu, "Buluş Bildirim Formu (BBF)"),
          " üzerinden ön başvuru yapabilirsiniz."
        ])
      ]));
    }
  }

  function karsilastirEtiketleriniGuncelle() {
    if (!sonucListesi || typeof sonucListesi.querySelectorAll !== "function") { return; }
    const dolu = karsilastirmaIdleri.length >= 3;
    const etiketler = sonucListesi.querySelectorAll(".tto-karsilastir-etiket");
    for (let i = 0; i < etiketler.length; i++) {
      const secili = karsilastirmaIdleri.indexOf(etiketler[i].getAttribute("data-cagri-id")) !== -1;
      const inp = etiketler[i].firstChild;
      if (inp && inp.type === "checkbox") { inp.checked = secili; }
      etiketler[i].classList[dolu && !secili ? "add" : "remove"]("tto-karsilastir-dolu");
    }
  }

  function karsilastirmaTablosunuCiz() {
    karsilastirSayiEl.textContent = String(karsilastirmaIdleri.length);
    if (karsilastirmaIdleri.length < 3) { uyariAyarla(karsilastirUyariEl, ""); }
    karsilastirmaBolumu.hidden = (karsilastirmaIdleri.length === 0);

    parcaIleDoldur(karsilastirGovde, function (hedef) {
      karsilastirmaIdleri.forEach(function (id) {
        const cagri = CAGRI_MAP[id];
        if (!cagri) { return; }
        const birim = TTO_BIRIMLER[cagri.ttoBirimi] || TTO_BIRIMLER.arge;
        hedef.appendChild(elOlustur("tr", null, [
          elOlustur("td", null, [elOlustur("strong", { text: cagriKisaKod(cagri) }), " — " + cagri.ad]),
          elOlustur("td", { text: cagri.butceMetin }),
          elOlustur("td", { text: ETIKET_DESTEK_TURU[cagri.destekTuru] || "-" }),
          elOlustur("td", { text: cagri.sureMetin }),
          elOlustur("td", { text: cagri.basvuruDonemi }),
          elOlustur("td", null, [disLink(cagri.basvuruPortali, "Başvuru Portalı")]),
          elOlustur("td", null, [disLink(birim.url, birim.ad)])
        ]));
      });
    });
    iframeYukseklikBildir();
  }

  function butceSiralamasiDegeri(item) {
    return item.cagri.ustLimitsiz ? 1000000000 : (item.etkinButce > 0 ? item.etkinButce : -1);
  }

  const SONUC_SIRALAYICILAR = {
    butce_azalan: function (a, b) { return (butceSiralamasiDegeri(b) - butceSiralamasiDegeri(a)) || puanKarsilastir(a, b); },
    sure_artan: function (a, b) { return ((a.cagri.maxSureAy || 999) - (b.cagri.maxSureAy || 999)) || (b.puan - a.puan); },
    surekli_once: function (a, b) { return (Number(b.cagri.surekliAcik) - Number(a.cagri.surekliAcik)) || puanKarsilastir(a, b); }
  };

  function sonucFiltreleriniSifirla() {
    sonucKategoriSecim.value = "tumu";
    if (sonucSiralaSecim) { sonucSiralaSecim.value = "uygunluk"; }
    if (sonucAraInput) { sonucAraInput.value = ""; }
    sadeceSurekliSecim.checked = false;
    if (sadeceHibe100Secim) { sadeceHibe100Secim.checked = false; }
    if (sadeceUluslararasiSecim) { sadeceUluslararasiSecim.checked = false; }
  }

  function sonuclariCiz() {
    if (!sonCevap) { return; }

    const seciliKat = sonucKategoriSecim.value;
    const siralama = sonucSiralaSecim ? sonucSiralaSecim.value : "uygunluk";
    const aranan = trNormalize(sonucAraInput ? sonucAraInput.value.trim() : "");
    const sadeceSurekli = sadeceSurekliSecim.checked;
    const sadeceHibe100 = sadeceHibe100Secim ? sadeceHibe100Secim.checked : false;
    const sadeceUluslararasi = sadeceUluslararasiSecim ? sadeceUluslararasiSecim.checked : false;

    if (filtreTemizleBtn) {
      filtreTemizleBtn.hidden = !(seciliKat !== "tumu" || aranan || sadeceSurekli || sadeceHibe100 || sadeceUluslararasi || siralama !== "uygunluk");
    }

    const gorunenler = sonEslesenler.filter(function (item) {
      if (seciliKat !== "tumu" && item.cagri.kategori !== seciliKat) { return false; }
      if (sadeceSurekli && !item.cagri.surekliAcik) { return false; }
      if (sadeceHibe100 && item.cagri.destekTuru !== "hibe_100") { return false; }
      if (sadeceUluslararasi && item.cagri.kategori !== "G" && !item.cagri.uluslararasiKonsorsiyum) { return false; }
      if (aranan && item.cagri._aramaHavuzu.indexOf(aranan) === -1) { return false; }
      return true;
    }).slice();
    if (SONUC_SIRALAYICILAR[siralama]) { gorunenler.sort(SONUC_SIRALAYICILAR[siralama]); }

    if (filtreSayacEl) { filtreSayacEl.textContent = "Gösterilen: " + gorunenler.length + " / " + sonEslesenler.length + " program"; }
    sonuclarBolumu.hidden = false;
    secimOzetiCiz(sonCevap);
    bilgiNotlariniCiz(sonCevap, gorunenler);

    if (gorunenler.length === 0) {
      sonucBaslik.textContent = "Seçilen Kriterlere Uygun Destek Programı Bulunamadı";
      sonucOzet.textContent = "Süzgeçleri sıfırlayabilir, bazı alanları \"Fark etmez\" yapabilir veya projenize özel fon yönlendirmesi için Samsun-TTO ile iletişime geçebilirsiniz.";
      parcaIleDoldur(sonucListesi, function (hedef) {
        hedef.appendChild(elOlustur("div", { cls: "tto-bos-durum" }, [
          elOlustur("p", { text: "Mevcut süzgeçler dar geldiyse kriterleri gevşetebilir veya doğrudan Samsun-TTO uzmanlarımızla ön görüşme planlayabilirsiniz." }),
          elOlustur("div", { cls: "tto-buton-grubu" }, [
            elOlustur("a", { cls: "tto-ana-btn", href: "mailto:" + TTO_ILETISIM.eposta + "?subject=" + encodeURIComponent("[Samsun-TTO] Proje Destek Ön Görüşme Talebi"), text: "TTO’ya E-posta Gönder" }),
            elOlustur("a", { cls: "tto-ikincil-btn", href: "tel:" + TTO_ILETISIM.telefonHref, text: "TTO’yu Ara" })
          ])
        ]));
      });
      iframeYukseklikBildir();
      return;
    }

    sonucBaslik.textContent = "Kriterlerinize Uygun " + gorunenler.length + " Destek Programı Bulundu";
    sonucOzet.textContent = "Programlar seçtiğiniz sıralamaya göre listelenmiştir. En fazla 3 programı işaretleyerek yan yana karşılaştırabilir veya doğrudan Samsun-TTO’ya başvurabilirsiniz.";

    const karsilastirmaDolu = karsilastirmaIdleri.length >= 3;
    parcaIleDoldur(sonucListesi, function (hedef) {
      gorunenler.forEach(function (item, sira) {
        const cagri = item.cagri;
        const birim = TTO_BIRIMLER[cagri.ttoBirimi] || TTO_BIRIMLER.arge;
        const seciliMi = karsilastirmaIdleri.indexOf(cagri.id) !== -1;

        const kChk = elOlustur("input", { type: "checkbox", checked: seciliMi });
        kChk.addEventListener("change", function () {
          if (kChk.checked) {
            if (karsilastirmaIdleri.length >= 3) {
              kChk.checked = false;
              uyariAyarla(karsilastirUyariEl, "En fazla 3 programı aynı anda karşılaştırabilirsiniz. Yeni bir program eklemek için mevcut seçimlerden birini kaldırınız.");
              return;
            }
            if (karsilastirmaIdleri.indexOf(cagri.id) === -1) { karsilastirmaIdleri.push(cagri.id); }
          } else {
            karsilastirmaIdleri = karsilastirmaIdleri.filter(function (x) { return x !== cagri.id; });
          }
          uyariAyarla(karsilastirUyariEl, "");
          karsilastirmaTablosunuCiz();
          karsilastirEtiketleriniGuncelle();
        });

        const basvuruMetni = basvuruMetniOlustur(cagri, sonCevap);
        const konu = "[Samsun-TTO Başvuru Talebi] " + cagriBaslikMetni(cagri);
        const ayniLinkMi = String(cagri.basvuruPortali || "").replace(/\/+$/, "") === String(cagri.resmiLink || "").replace(/\/+$/, "");

        const mailA = elOlustur("a", { cls: "tto-link-ana", href: "mailto:" + TTO_ILETISIM.eposta + "?subject=" + encodeURIComponent(konu) + "&body=" + encodeURIComponent(basvuruMetni) });
        ikonluMetinEkle(mailA, IKONLAR.mail, "TTO’ya E-posta ile Başvur");

        const telA = elOlustur("a", { cls: "tto-link-sade", href: "tel:" + TTO_ILETISIM.telefonHref });
        ikonluMetinEkle(telA, IKONLAR.tel, "TTO’yu Ara");

        const resmiA = disLink(cagri.resmiLink, "", "tto-link-sade");
        ikonluMetinEkle(resmiA, IKONLAR.belge, "Resmi Çağrı Sayfası");

        let portalA = null;
        if (cagri.basvuruPortali && !ayniLinkMi) {
          portalA = disLink(cagri.basvuruPortali, "", "tto-link-sade");
          ikonluMetinEkle(portalA, IKONLAR.portal, "Başvuru Portalı");
        }

        const kopyalaBtn = elOlustur("button", { type: "button", cls: "tto-ikincil-btn" });
        const kopyalaSpan = ikonluMetinEkle(kopyalaBtn, IKONLAR.kopyala, "Başvuru Özetini Kopyala");
        kopyalaBtn.addEventListener("click", function () { metniPanoyaKopyala(basvuruMetni, kopyalaSpan); });

        const metaVerileri = [
          ["Bütçe / Destek Oranı", cagri.butceMetin],
          ["Destek Türü", ETIKET_DESTEK_TURU[cagri.destekTuru] || "-"],
          ["Azami Süre", cagri.sureMetin],
          ["Başvuru Dönemi", cagri.basvuruDonemi]
        ];

        hedef.appendChild(elOlustur("article", { cls: sira === 0 ? "tto-kart tto-kart-birinci" : "tto-kart" }, [
          elOlustur("div", { cls: "tto-kart-ust" }, [
            elOlustur("div", { cls: "tto-kart-baslik-grubu" }, [
              elOlustur("div", { cls: "tto-kart-ust-etiketler" }, [
                elOlustur("span", { cls: "tto-kart-sira", text: "#" + (sira < 9 ? "0" : "") + (sira + 1) }),
                sira === 0 ? elOlustur("span", { cls: "tto-kart-eniyi", text: "En Yüksek Uyum" }) : null,
                elOlustur("span", { cls: "tto-kart-kategori", text: KATEGORI_ADLARI[cagri.kategori] }),
                elOlustur("span", { cls: "tto-kart-rozet", text: ETIKET_DESTEK_TURU[cagri.destekTuru] || "Destek" }),
                cagri.surekliAcik ? elOlustur("span", { cls: "tto-kart-rozet tto-kart-surekli", text: "Sürekli Açık" }) : null
              ]),
              elOlustur("h3", { text: cagriBaslikMetni(cagri) })
            ]),
            elOlustur("div", { cls: "tto-kart-sag" }, [
              elOlustur("span", { cls: "tto-skor-kutu" }, [
                "Uyum: %" + item.puan + " ",
                elOlustur("progress", { value: item.puan, max: 100 })
              ]),
              elOlustur("label", {
                cls: "tto-onay-etiketi tto-karsilastir-etiket" + (karsilastirmaDolu && !seciliMi ? " tto-karsilastir-dolu" : ""),
                "data-cagri-id": cagri.id
              }, [kChk, "Karşılaştır"])
            ])
          ]),
          elOlustur("p", { cls: "tto-kart-ozet", text: cagri.ozet }),
          elOlustur("div", { cls: "tto-meta-grid" }, metaVerileri.map(function (kv) {
            return elOlustur("div", { cls: "tto-meta-oge" }, [
              elOlustur("span", { cls: "tto-meta-etiket", text: kv[0] }),
              elOlustur("span", { cls: "tto-meta-deger", text: kv[1] })
            ]);
          })),
          elOlustur("div", { cls: "tto-kart-detay-grid" }, [
            elOlustur("div", { cls: "tto-kart-detay-sol" }, [
              elOlustur("p", { cls: "tto-detay-baslik", text: "Samsun-TTO Birimi ve Önemli Şart" }),
              elOlustur("p", { cls: "tto-birim-metin" }, [disLink(birim.url, birim.ad)]),
              cagri.ozelNot ? elOlustur("p", { cls: "tto-birim-metin", text: cagri.ozelNot }) : null
            ]),
            elOlustur("div", { cls: "tto-kart-detay-sag" }, [
              elOlustur("p", { cls: "tto-detay-baslik", text: "Eşleşme Gerekçeleri" }),
              elOlustur("ul", { cls: "tto-gerekce-liste" },
                item.uygunNedenler.map(function (n) { return elOlustur("li", { cls: "tto-madde-uygun", text: n }); })
                  .concat(item.uyarilar.map(function (u) { return elOlustur("li", { cls: "tto-madde-uyari", text: "Kontrol: " + u }); }))
              )
            ])
          ]),
          elOlustur("div", { cls: "tto-aksiyonlar" }, [mailA, telA, resmiA, portalA, kopyalaBtn])
        ]));
      });
    });
    iframeYukseklikBildir();
  }

  function sonuclariCalistir() {
    if (!adim1GecerliMi(true)) { adimaGit(1); return; }
    if (!adim2GecerliMi(true)) { adimaGit(2); return; }
    sonCevap = cevaplariTopla();
    karsilastirmaIdleri = [];
    uyariAyarla(karsilastirUyariEl, "");
    sonucFiltreleriniSifirla();

    sonEslesenler = eslesenleriHesapla(sonCevap);
    sonucKategorileriniGuncelle(sonEslesenler);
    canliSayaciGuncelle();
    karsilastirmaTablosunuCiz();
    sonuclariCiz();

    form.hidden = true;
    if (heroAdimBilgiEl) { heroAdimBilgiEl.textContent = "Değerlendirme Sonucu · " + sonEslesenler.length + " Program"; }
    if (typeof sonuclarBolumu.scrollIntoView === "function") { sonuclarBolumu.scrollIntoView({ behavior: "smooth" }); }
    iframeYukseklikBildir();
  }

  /* ==========================================================================
     BÖLÜM 6: CANLI ARANABİLİR 70 PROGRAMLIK REHBER & TAKVİM TABLOSU
     ========================================================================== */
  function tumProgramlariCiz() {
    toplamSayilariSenkronla();
    const seciliKat = tabloKategoriSecim ? tabloKategoriSecim.value : "tumu";
    const seciliDonem = tabloDonemSecim ? tabloDonemSecim.value : "tumu";
    const aranan = trNormalize(tabloAraInput ? tabloAraInput.value.trim() : "");

    const filtrelenen = TTO_CAGRILAR.filter(function (c) {
      if (seciliKat !== "tumu" && c.kategori !== seciliKat) { return false; }
      if (seciliDonem !== "tumu" && !donemUygunMu(c, seciliDonem)) { return false; }
      if (aranan && c._aramaHavuzu.indexOf(aranan) === -1) { return false; }
      return true;
    });

    if (tabloBilgiEl) {
      tabloBilgiEl.textContent = "Toplam " + TTO_CAGRILAR.length + " program içinden " + filtrelenen.length + " program gösteriliyor.";
    }

    parcaIleDoldur(programTablosu, function (hedef) {
      filtrelenen.forEach(function (c) {
        hedef.appendChild(elOlustur("tr", null, [
          elOlustur("td", null, [elOlustur("span", { cls: "tto-tablo-kat-rozet", text: c.kategori })]),
          elOlustur("td", null, [elOlustur("strong", { text: cagriKisaKod(c) })]),
          elOlustur("td", { text: c.ad }),
          elOlustur("td", { text: c.butceMetin }),
          elOlustur("td", { text: c.sureMetin }),
          c.surekliAcik
            ? elOlustur("td", null, [elOlustur("span", { cls: "tto-surekli-etiket", text: c.basvuruDonemi })])
            : elOlustur("td", { text: c.basvuruDonemi }),
          elOlustur("td", null, [disLink(c.resmiLink, "Detay")])
        ]));
      });
    });
    iframeYukseklikBildir();
  }

  /* ==========================================================================
     OLAY DİNLEYİCİLERİ & BAŞLATMA
     ========================================================================== */
  function konuCipleriniSenkronla() {
    if (!konuEtiketleriEl || typeof konuEtiketleriEl.querySelectorAll !== "function") { return; }
    const mevcutKucuk = trNormalize((alanElMap.ozet.value || "").trim());
    const butonlar = konuEtiketleriEl.querySelectorAll(".tto-konu-cip");
    for (let i = 0; i < butonlar.length; i++) {
      const konu = butonlar[i].getAttribute("data-konu") || "";
      const etiket = butonlar[i].getAttribute("data-etiket") || konu;
      const aktif = Boolean(konu && mevcutKucuk.indexOf(trNormalize(konu)) !== -1);
      butonlar[i].setAttribute("aria-pressed", aktif ? "true" : "false");
      butonlar[i].textContent = (aktif ? "✓ " : "+ ") + etiket;
    }
  }

  function tumFormuSifirla() {
    FORM_ALANLARI.forEach(function (f) { if (alanElMap[f[0]]) { alanElMap[f[0]].value = f[2]; } });
    if (sonucAraInput) { sonucAraInput.value = ""; }
    tumHedefleriGoster = false;
    sonCevap = null;
    sonEslesenler = [];
    karsilastirmaIdleri = [];
    uyariAyarla(karsilastirUyariEl, "");
    form.hidden = false;
    sonuclarBolumu.hidden = true;
    sonucListesi.textContent = "";
    bilgiNotlari.textContent = "";
    secimOzetiEl.textContent = "";
    kosulluAlanlariGuncelle(false);
    karsilastirmaTablosunuCiz();
    adimaGit(1);
    konuCipleriniSenkronla();
    canliSayaciGuncelle();
  }

  if (profilKartlariKapsayici) {
    const kartlar = profilKartlariKapsayici.querySelectorAll(".tto-profil-kart");
    for (let i = 0; i < kartlar.length; i++) {
      kartlar[i].addEventListener("click", function () {
        const yeniProfil = this.getAttribute("data-profil") || "";
        const degisti = yeniProfil !== profilInput.value;
        profilInput.value = yeniProfil;
        kosulluAlanlariGuncelle(degisti);
        sonuclarBolumu.hidden = true;
      });
    }
    radyoGrubuKlavyeBagla(profilKartlariKapsayici, ".tto-profil-kart");
  }

  radyoGrubuKlavyeBagla(amacKartlariEl, ".tto-amac-kart");
  if (tumHedeflerBtn) { tumHedeflerBtn.addEventListener("click", function () { tumHedefleriGoster = !tumHedefleriGoster; amacKartlariniCiz(); }); }

  if (konuEtiketleriEl && typeof konuEtiketleriEl.querySelectorAll === "function") {
    const butonlar = konuEtiketleriEl.querySelectorAll(".tto-konu-cip");
    for (let i = 0; i < butonlar.length; i++) {
      butonlar[i].addEventListener("click", function () {
        const konu = this.getAttribute("data-konu") || "";
        if (!konu) { return; }
        const mevcut = (alanElMap.ozet.value || "").trim();
        const parcalar = mevcut ? mevcut.split(",").map(function (s) { return s.trim(); }).filter(Boolean) : [];
        const aranan = trNormalize(konu);
        const idx = parcalar.findIndex(function (s) { return trNormalize(s) === aranan; });
        if (idx !== -1) { parcalar.splice(idx, 1); alanElMap.ozet.value = parcalar.join(", "); }
        else if (trNormalize(mevcut).indexOf(aranan) === -1) { parcalar.push(konu); alanElMap.ozet.value = parcalar.join(", "); }
        konuCipleriniSenkronla();
        canliSayaciGuncelle();
      });
    }
  }

  [1, 2, 3, 4].forEach(function (no) {
    if (sekmeButonlari[no]) { sekmeButonlari[no].addEventListener("click", function () { adimaGit(no); }); }
  });
  if (geriBtn) { geriBtn.addEventListener("click", function () { if (aktifAdim > 1) { adimaGit(aktifAdim - 1); } }); }
  if (ileriBtn) { ileriBtn.addEventListener("click", function () { if (aktifAdim < 4) { adimaGit(aktifAdim + 1); } }); }
  if (hizliSonucBtn) { hizliSonucBtn.addEventListener("click", sonuclariCalistir); }

  form.addEventListener("change", function () {
    uyariAyarla(adim1Uyari, "");
    uyariAyarla(adim2Uyari, "");
    hizliSonucButonunuGuncelle();
    canliSayaciGuncelle();
  });
  alanElMap.ozet.addEventListener("input", gecikmeliCalistir(function () { konuCipleriniSenkronla(); canliSayaciGuncelle(); }, 120));
  form.addEventListener("submit", function (e) { e.preventDefault(); sonuclariCalistir(); });
  form.addEventListener("reset", function () { setTimeout(tumFormuSifirla, 0); });

  if (duzenleBtn) {
    duzenleBtn.addEventListener("click", function () {
      form.hidden = false;
      sonuclarBolumu.hidden = true;
      adimaGit(1);
      if (typeof form.scrollIntoView === "function") { form.scrollIntoView({ behavior: "smooth" }); }
    });
  }
  if (yeniBtn) {
    yeniBtn.addEventListener("click", function () {
      tumFormuSifirla();
      if (typeof form.scrollIntoView === "function") { form.scrollIntoView({ behavior: "smooth" }); }
    });
  }
  if (yazdirBtn) { yazdirBtn.addEventListener("click", function () { if (typeof window.print === "function") { window.print(); } }); }

  [sonucKategoriSecim, sonucSiralaSecim, sadeceSurekliSecim, sadeceHibe100Secim, sadeceUluslararasiSecim].forEach(function (el) {
    if (el) { el.addEventListener("change", sonuclariCiz); }
  });
  if (sonucAraInput) { sonucAraInput.addEventListener("input", gecikmeliCalistir(sonuclariCiz, 120)); }
  if (filtreTemizleBtn) { filtreTemizleBtn.addEventListener("click", function () { sonucFiltreleriniSifirla(); sonuclariCiz(); }); }
  karsilastirTemizleBtn.addEventListener("click", function () {
    karsilastirmaIdleri = [];
    uyariAyarla(karsilastirUyariEl, "");
    karsilastirmaTablosunuCiz();
    karsilastirEtiketleriniGuncelle();
  });

  [tabloKategoriSecim, tabloDonemSecim].forEach(function (el) { if (el) { el.addEventListener("change", tumProgramlariCiz); } });
  if (tabloAraInput) { tabloAraInput.addEventListener("input", gecikmeliCalistir(tumProgramlariCiz, 120)); }
  if (katalogDetayEl && typeof katalogDetayEl.addEventListener === "function") { katalogDetayEl.addEventListener("toggle", iframeYukseklikBildir); }

  adim2GruplariniCiz();
  toplamSayilariSenkronla();
  kosulluAlanlariGuncelle(false);
  adimaGit(1);
  tumProgramlariCiz();
  canliSayaciGuncelle();
})();
