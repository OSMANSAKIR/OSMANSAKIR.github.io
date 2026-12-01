---
title: "ENGRUN"
description: "YDS, e-YDS ve YÖKDİL'e hazırlananlar için oyunlaştırılmış, açık kaynak bir çalışma uygulaması."
date: "2026-11-24"
tag: "Eğitim / Oyun"
image: "/projects/engrun-wallpaper.png"
type: "case-study"
draft: false
---

# Bilgi

YDS'ye 10 gün kala fark ettim ki sadece deneme çözmek beni pek ilerletmiyordu. Bir deneme çözüyordum, yanlışlarıma bakıyordum, bir sonraki denemede yine aynı yerlerde takılıyordum. Ben de kendime, hem sınava kadar her gün açmak isteyeceğim hem de gerçekten bir şey öğretecek bir çalışma aracı yapmaya karar verdim. Ortaya ilk adı **YDS Koşusu** olan bu uygulama çıktı. Sonradan herkesin kullanabileceği bir ürüne dönüşünce adını **ENGRUN** koydum.

Sınavdan sonra da projeyi bırakmak istemedim. Herkesin kullanabileceği hâle getirip açık kaynak olarak yayınladım. Uygulama YDS, e-YDS ve YÖKDİL'i destekliyor, içinde 4 tam deneme seti olmak üzere 420 özgün soru var.

[Uygulamayı dene](https://osmansakir.github.io/engrun/) · [GitHub](https://github.com/OSMANSAKIR/engrun)

![engrun-genis](/projects/engrun-genis.jpg)

# Nasıl çalışıyor?

Uygulamayı açınca önce hangi sınava hazırlandığını ve ÖSYM takviminden sınav tarihini seçiyorsun. Hedef puanını ve günde ne kadar çalışabileceğini de girince sana sınava kadar günlük bir yol haritası çıkarıyor. Bu plan sabit değil; her gün çözdüğün sorulara bakıp en çok puan kaybettiğin bölümleri öne alıyor. Sınav yaklaştıkça denemeler sıklaşıyor, son günlerde ise yeni konu yerine sadece eski hataların tekrar ediliyor.

İşin oyun kısmında Balatro'dan ilham aldım. Sınavın her bölümü bir "kapı" ve kapıyı geçmek için hedef puana ulaşman gerekiyor. Puan **çip × çarpan** şeklinde hesaplanıyor: art arda doğru yaptıkça çarpan büyüyor, yanlış yaptıkça kalp kaybediyorsun. Bir konuda ustalaştıkça da jokerler açılıyor. Mesela 20 bağlaç sorusunu doğru yapınca bağlaç sorularından iki kat puan alıyorsun. Bu sayede oyundaki ödül, zayıf olduğun konuyu çalışmaya bağlanıyor.

![Sınav seçimi](/projects/engrun-hedef.jpg) ![Koşu modu](/projects/engrun-kosu.jpg)

# Öğrenme tarafı

Oyunlaştırma kısmı eğlenceli ama asıl derdim öğrenmekti. O yüzden uygulamadaki her mekaniği öğrenme üzerine yapılmış araştırmalara dayandırmaya çalıştım:

- **Her yanlıştan sonra açıklama:** Doğru cevabın neden doğru olduğu, her yanlış şıkkın neden elendiği ve sorudaki ipucu kelimeler hemen gösteriliyor.
- **"Ne kadar eminsin?" sorusu:** Cevap vermeden önce "Eminim", "Kararsızım" ya da "Tahmin" seçiyorsun. Emin olup yanıldığın sorular "kırmızı desteye" düşüyor ve daha sık geri geliyor, çünkü insan en iyi bu tür sürpriz hatalardan öğreniyor.
- **Aralıklı tekrar:** Yanlış yaptığın soru aynı gün, sonra 1, 3 ve 6 gün sonra tekrar karşına çıkıyor.
- **Kelime işaretleme:** Bilmediğin kelimeye dokununca anlamı çıkıyor ve kelime kartlarına ekleniyor.
- **Okurken müzik yok:** Müzik okuma sorularında kendiliğinden kısılıyor, denemeler ise tamamen sessiz.

![Açıklama ekranı](/projects/engrun-aciklama.jpg)![Soru ekranı](/projects/engrun-analiz.jpg) 

# Sorular

Projenin en çok uğraştıran kısmı sorulardı. ÖSYM soruları telifli olduğu için herkese açık bir projede kullanamazdım. Bu yüzden her soruyu, gerçek bir YDS sorusunun ölçtüğü beceriyi aynı zorlukta ölçecek ama konusu, cümleleri ve şıkları tamamen farklı olacak şekilde sıfırdan yazdırdım. Mesela kaynak soru zaman uyumunu ölçüyorsa, yeni soru da zaman uyumunu ölçüyor ama bambaşka bir konuda.

Sonra iki kontrolden geçirdim. İlki kopya kontrolü: her soruyu kaynakla kelime kelime karşılaştırıp ortak ifade çıkan yerleri yeniden yazdırdım. İkincisi "kör çözüm": deneme setlerindeki 320 sorunun her biri, cevap anahtarını görmeyen ayrı bir çözücüye baştan çözdürüldü ve hepsinde aynı cevap çıktı. Böylece iki doğru cevabı olan ya da bozuk soruları ayıklamış oldum.

<video controls width="3338" height="2160">
  <source src="/projects/engrun-run-video-4k-v2.mov" type="video/mp4">
</video>

# Teknik

Uygulama TypeScript ile yazıldı. Framework, sunucu ya da hesap yok; ilerleme tarayıcıda saklanıyor. Müzik ve ses efektleri de dosya olarak değil, tarayıcının içinde kodla üretiliyor, yani telif derdi yok. Uygulamayı Claude Code yardımıyla geliştirdim.

İlk sürüm, sınava yetişsin diye yazılmış 2.800 satırlık tek bir HTML dosyasıydı. Proje büyüyünce kodu `strict` TypeScript ile ayarlar, oyun mantığı, ekranlar ve ses olarak ayrı modüllere böldüm. Puanlama, aralıklı tekrar ve günlük plan gibi mantık kısımları ekrandan ayrı olduğu için birim testleriyle denetleniyor. Her güncellemede GitHub Actions tip denetimini, testleri ve soru dosyalarının kontrolünü çalıştırıyor; hepsi geçerse siteyi kendiliğinden yayınlıyor.

İsteyen kendi Anthropic API anahtarını girerek "Bunu farklı açıkla" ve "Benzer soru üret" özelliklerini de açabiliyor. Anahtar sadece kullanıcının kendi tarayıcısında kalıyor ve yalnızca Anthropic'e gönderiliyor; ilerleme verisine hiç yazılmıyor.

Ve tabii ki proje büyüdükten sonra logo ile de imzamı atmak istedim. Bunun için de **Adobe Illustrator 2027**'den faydalandım. "ENG" kelimesi ingilizceyi, "RUN" kelimesi ise site içerisinde yaptığımız koşuları simgeliyor. Ortada bulunan karakter de yaptığımız koşuları simgeliyor. Ufak da olsa 'G' ve 'U' harfleri kapıları simgeliyor. Logoyu yaptıktan sonra da sekme simgesi için kare versiyonunu tasarladım.

![engrun-logo-y](/projects/engrun-logo-y.jpg)

## Frontend

- TypeScript (strict), HTML, CSS; framework yok
- Vite (geliştirme sunucusu ve derleme)
- Web Audio API (müzik ve efektler)

## Veri

- JSON (soru setleri ve sözlük)
- Python (soru doğrulama ve sözlük araçları)

## Test ve yayın

- Vitest (birim testleri)
- GitHub Actions (tip denetimi, testler, veri doğrulama ve otomatik yayın)
- GitHub Pages
- Kod MIT, sorular CC BY-NC 4.0 lisansıyla açık

## Tasarım

- Adobe Illustrator 2027
