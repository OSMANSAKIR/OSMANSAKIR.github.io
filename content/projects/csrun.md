---
title: "CSRUN"
description: "Bilgisayar mühendisliğinin 101'den 402'ye bütün konularını kapsayan, oyunlaştırılmış ve açık kaynak bir kavram çalışma uygulaması."
date: "2026-12-13"
tag: "Eğitim / Oyun"
image: "/projects/csrun-wallpaper.png"
type: "case-study"
draft: false
---

# Bilgi

[ENGRUN](/projects/engrun)'u bitirdikten sonra aynı yaklaşımı kendi alanıma uygulamak istedim. Bilgisayar mühendisliği okurken konular dört yıla ve onlarca derse dağılıyor. Big-O, derleyiciler, işletim sistemleri, veritabanları, dağıtık sistemler... Mezun olduktan sonra hepsini baştan sona tekrar etmenin derli toplu bir yolu yok. **CSRUN** bu boşluğu doldurmak için yaptığım, ENGRUN'un kardeşi olan bir uygulama.

Uygulama kod yazdırmıyor; kavramı anlayıp anlamadığını ölçüyor. Bilgisayar mühendisliğinin 13 dalında 600 özgün soru var. Her sorudan sonra doğru cevabın neden doğru olduğu ve her yanlış şıkkın neden yanlış olduğu açıklanıyor.

[Uygulamayı dene](https://osmansakir.com/csrun/) · [GitHub](https://github.com/OSMANSAKIR/csrun)

![CSRUN ana ekranı](/projects/csrun-harita.jpg) ![Müfredat haritası](/projects/csrun-mufredat.jpg)

# 101'den 402'ye

Türkiye'deki üniversitelerde ders kodları yılı gösterir: 1xx birinci sınıf, 4xx dördüncü sınıf. CSRUN'da bu kodları sorunun **derinliğini** göstermek için kullandım:

- **101 Temel:** Kavramı tanımak. "Stack hangi sırayla eleman çıkarır?"
- **201 Uygulama:** Kavramı küçük bir duruma uygulamak. Kısa bir pseudocode'un karmaşıklığını bulmak gibi.
- **301 Analiz:** İki yaklaşımı karşılaştırmak ya da bir hatanın sebebini bulmak.
- **401 Tasarım:** Kısıtları verilmiş gerçekçi bir durumda en uygun kararı ya da en büyük riski seçmek.
- **402 Bitirme:** Tek bir senaryo üzerinden birden çok dalı birleştiren bağlı sorular. Örneğin bir kargo takip sistemi için önce kuyruk, sonra veritabanı, sonra güvenlik.

Seviye, konunun hangi sınıfta okunduğunu değil sorunun ne kadar derin olduğunu söylüyor. "Raft nedir?" dördüncü sınıf konusu ama 101 sorusu. Bir seviyede en az 8 cevap verip son cevaplarının %70'ini doğru yaparsan bir üst seviyeye geçiyorsun.

Ana ekranda bir **müfredat haritası** var. 13 dal ve 4 seviye için son cevaplarının isabeti renklerle gösteriliyor, böylece nerede zayıf olduğun ilk bakışta belli oluyor.

# Oyun tarafı

Oyun mekaniklerini ENGRUN'dan aldım. **Koşu** modunda kapılar artık sınav bölümleri değil, seviyeler: 101'den başlayıp 402'ye kadar ilerliyorsun. Her kapıda farklı dallardan sorular geliyor.

- Puan yine **çip × çarpan** ile hesaplanıyor. Art arda doğru yaptıkça çarpan büyüyor; zor seviyelerin çipi de daha yüksek.
- Yanlış yaptıkça kalp kaybediyorsun.
- Ustalaştıkça jokerler açılıyor. **Big-O Gözü** algoritma ve veri yapısı sorularında, **Çekirdek** işletim sistemi ve eşzamanlılık sorularında, **Mimar** dağıtık sistem ve veritabanı sorularında çipi ikiye katlıyor.

Öğrenme tarafı da ENGRUN'la aynı ilkelere dayanıyor:
- **Güven bahsi:** Cevap vermeden önce "Eminim", "Kararsızım" ya da "Tahmin" seçiyorsun. Emin olup yanıldığın sorular kırmızı desteye düşüyor ve önce onlar geri geliyor.
- **Aralıklı tekrar:** Yanlış yaptığın soru aynı gün, sonra 1, 3 ve 6 gün sonra yeniden karşına çıkıyor.

![Soru ekranı](/projects/csrun-soru.jpg) ![Açıklama ekranı](/projects/csrun-aciklama.jpg)

# Sorular

**Hangi dallar olacak?** Dal listesini çıkarırken iki farklı yapay zekâ modeline hem müfredat hem de iş hayatı gözüyle eleştirttim. Bu eleştiri listeyi epey değiştirdi:
- Hesaplama kuramı ayrı bir dal olmaktan çıktı. P/NP Algoritmalar'a, otomata Derleyiciler'e taşındı.
- Eşzamanlılık kendi başına bir dal oldu.
- Yapay zekâ ve makine öğrenmesi için yeni bir dal eklendi.

**Kurallar:** Ezber sorusu yok; port numarası, katman numarası ya da isim sorulmuyor. Ölçütüm şuydu: "Konuyu anlayan ama ayrıntıyı ezberlememiş biri akıl yürütüp bulabilir mi?" Çeldiriciler gerçek yanılgılardan geliyor; "hepsi" ya da "hiçbiri" şıkkı yok. Kod yazdırmak yok ama Big-O ve eşzamanlılık sorularında en fazla 8 satırlık pseudocode okutuluyor.

**Nasıl yazıldı ve denetlendi?**
- 600 soru 25 parçaya bölündü ve her parçayı ayrı bir yapay zekâ ajanı yazdı.
- Sonra her soru, cevap anahtarını görmeyen ayrı bir modele baştan çözdürüldü.
- 600 sorunun 600'ünde aynı cevap çıktı. Çözücünün not düştüğü 3 soru ayrıca incelendi; ikisinin ifadesi netleştirildi.
- Bir doğrulama betiği her soruyu biçim, etiket ve şık dengesi açısından denetliyor. Doğru cevaplar A'dan E'ye eşit dağılıyor.

![402 senaryosu](/projects/csrun-senaryo.jpg)

# Tasarım

CSRUN'un ENGRUN'dan bambaşka görünmesini istedim:
- ENGRUN bir gece atari salonu gibi: neon renkler, yuvarlak köşeler, parıltılar.
- CSRUN ise bir mühendislik föyü gibi: IBM'in Carbon tasarım sisteminden esinlenen keskin köşeler, ince çizgiler, gölgesiz kutular ve tek bir mavi vurgu rengi.

Yazı tipi olarak IBM Plex Sans'ı, sayılar ve kodlar için IBM Plex Mono'yu kullandım. Açık ve koyu temanın ikisi de var.

İki uygulama birbirine bağlı. CSRUN'un üst çubuğunda ENGRUN'a giden bir düğme var; bu düğme ENGRUN'un kendi tasarım diliyle hazırlandı: altın sarısı, Bungee yazı tipi, alttan 3D gölge. ENGRUN'daki CSRUN düğmesi de CSRUN'un diliyle yapıldı: koyu zemin, mavi `>_` işareti, keskin köşe.

# Teknik

CSRUN, ENGRUN'un kod tabanından türedi. Aralıklı tekrar, güven bahsi, koşu ve kayıt sistemi aynen kaldı. YDS'ye özel kısımları ise söktüm; sınav takvimi, hedef puan planı, sözlük ve kelime kartları bunlara dahil. Yerlerine dallar, seviyeler, müfredat haritası, seviye testi ve genel test geldi. Dalların, etiketlerin ve seviyelerin tek kaynağı bir JSON dosyası; hem uygulama hem doğrulama betiği oradan okuyor. Uygulamayı Claude Code yardımıyla geliştirdim.

İsteyen kendi Anthropic API anahtarını girerek "Bunu farklı açıkla" ve "Benzer soru üret" özelliklerini açabiliyor. Anahtar sadece kullanıcının tarayıcısında kalıyor.

## Frontend

- TypeScript (strict), HTML, CSS; framework yok
- Vite (geliştirme sunucusu ve derleme)
- Web Audio API (seviyeye göre değişen müzik ve efektler)

## Veri

- JSON (600 soru, dal ve etiket listesi)
- Python (soru doğrulama ve kör çözüm araçları)

## Test ve yayın

- Vitest (birim testleri)
- GitHub Actions (tip denetimi, testler, soru doğrulama ve otomatik yayın)
- GitHub Pages
- Kod MIT, sorular CC BY-NC 4.0 lisansıyla açık

## Tasarım

- IBM Plex Sans ve IBM Plex Mono
