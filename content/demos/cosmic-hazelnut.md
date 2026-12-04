---
title: "Kozmik Fındık nasıl yapıldı?"
date: "2026-12-05"
---

# Fikir

Bir sincap, bir fidan ve bir fındık. Başlangıç noktası buydu: Karadeniz'in fındığından uzaya kadar uzanan bir ağaç. Sincap fındık topladıkça ağaç büyüyor, ağaç büyüdükçe gökyüzü kararıyor, yıldızlar çıkıyor ve sonunda atmosferin en üst katmanına, ekzosfere varıyorsun. Orada seni kozmik fındık bekliyor.

Oyunu tek seferde değil, oynadıkça değiştirerek tur tur geliştirdim. İlk sürümde sadece sincap, ağaç ve zamanlama kutusu vardı. Sonra her turda oynayıp neyin eksik, neyin sinir bozucu olduğunu not ettim. Büyüme çok hızlıydı, yaklaşık 100 fındıkta bitecek şekilde yavaşlattık. Kaçırılan fındıklar düşsün ve puan vermesin istedim, kutunun içine yeşil bir hedef alanı ekledik. Ardından başta sincabı süpürgesiyle kovalayan nine, fındık çalan kargalar, kombo, nadir altın ve elmas fındıklar, şapka, kravat, atkı gibi aksesuarlar geldi. En son tepede bir boss savaşı ve uçan sincap olarak yere süzülme eklendi.

# Nasıl oynanıyor?

- W A S D ile sincap dallarda geziyor. Bir fındığın yanına gelince üstünde bir kutu çıkıyor; gidip gelen çubuğu yeşil alanda durdurmak için BOŞLUK'a basıyorsun. Ortadaki açık yeşil şerit tam isabet sayılıyor ve %30 daha fazla büyütüyor.
- Ağaç yükseldikçe yeşil alan daralıyor, çubuk hızlanıyor. Altın fındık (%5 ihtimal) dört fındık değerinde ama daha zor. Elmas fındık (%1 ihtimal) on sekiz fındık değerinde ve yeşil alanı neredeyse bir çizgi kadar.
- Arka arkaya tutturduğun her fındık büyümeye %5 ekliyor, en fazla %50'ye kadar. Kargalar ağaç büyüdükçe çoğalıyor (en fazla dört) ve fındıklarını kapıp kaçıyor.
- Ekzosferde kozmik fındık uyanıyor. Tepede süzülüp üstüne yanan kabuklar fırlatıyor, sonra bir dala konup birkaç saniye bekliyor. Onu dört kez yakalaman gerekiyor.
- Sonra sincap fındığı kucaklayıp uçan sincap gibi aşağı süzülüyor: A/D ile yön veriyor, S ile dalıyor, W ile yavaşlıyor. Yolda karşıdan karşıya geçen kargalara çarparsan takla atıyorsun. Yere değdiğin an süren duruyor.
- Her oyunda sincabın kürk rengi değişiyor: kızıl, beyaz, siyah, gri, kahverengi, açık kahve ve koyu kahve. Altın sincap ise %2 ihtimalle çıkıyor. Sol alttaki portre de kürküne ve topladığın aksesuarlara göre değişiyor.

![Sol alttaki portre: sekiz kürk rengi ve farklı aksesuarlar](/demos/cosmic-hazelnut-portraits.png)

# Teknik

Oyunda tek bir hazır resim ya da ses dosyası yok; her şey kodla çiziliyor ve anlık sentezleniyor.

## Görüntü

- Oyun 384×216 piksellik küçük bir canvas'a çiziliyor, tarayıcı da bunu `image-rendering: pixelated` ile büyütüyor. Yani oyundaki bir birim ekranda tam olarak bir piksel.
- Sprite'lar metin satırları olarak yazılı: her karakter paletteki bir renge karşılık geliyor. Tarayıcı bunları ilk kullanıldıklarında küçük canvas'lara çizip önbelleğe alıyor. Kürk renkleri altı karakterin rengini değiştirerek, aksesuarlar da üç renk karakteriyle beşer farklı renge boyanıyor.
- Arka plan (gökyüzü geçişi, güneş, yıldızlar, kutup ışıkları ve bahçe) sadece dikdörtgen doldurmayla çiziliyor. Rastgelelik sabit bir tohumdan geldiği için her şey her seferinde aynı yere düşüyor.
- HUD'daki yükseklik gerçek atmosfer katmanlarına göre ölçekleniyor: troposfer 12 km, stratosfer 50 km, mezosfer 85 km, termosfer 600 km.

## Ağaç

- Ağaç, düğümlerden ve onları bağlayan dallardan oluşan bir grafik. Yakaladığın her fındık bir "büyüme bütçesi" bırakıyor ve bu bütçe uçlardaki dallara dağıtılıyor.
- Bir dalın ne kadar uzayabileceği tepeye olan uzaklığına bağlı; bu yüzden ağaç aşağıda geniş, yukarıda sivri. Gövdenin kalınlığı da bir dalın üstünde kaç dal taşıdığından hesaplanıyor.
- Sincap serbestçe uçmuyor, bu grafiğin üzerinde yürüyor. Bir çatala geldiğinde bastığın yöne en çok uyan dalı seçiyor.

## Ses

- Müzik Web Audio ile anlık üretiliyor: iki kare dalga, bir üçgen dalga bas ve gürültüden yapılmış davullar. Arkada 16 ölçülük özgün bir döngü çalıyor.
- Ağaç yükseldikçe müziğe katmanlar ekleniyor, tempo 112'den 140'a çıkıyor ve son bölümde şarkı bir ton yukarı modüle oluyor. Nine yaklaştığında ve boss savaşında bir gerilim katmanı açılıyor.

## Karşılaştırma

- Bitirdiğinde süren, diğer oyuncuların süreleriyle bir dağılım grafiğinde karşılaştırılıyor. Şu an eğri, oyunun kendi büyüme kurallarıyla simüle edilmiş 400 oyuncudan oluşuyor; gerçek sonuçlar toplandıkça onlarla değişecek.

# Süreç

Oyunu Claude Code ile birlikte geliştirdim. Fikri, kuralları ve her turda neyin değişeceğini ben belirledim, kodu birlikte yazdık. İlk turda sprite'lar, ses motoru ve arka plan paralel çalışan ayrı ajanlara verildi, oyun motoru da bunları bir araya getirdi. Kapak görselini ve sincabın portresini Gemini ile ürettim. Kapağı oyunun piksel ızgarasına (384×216) oturtup renklerini 96'ya indirdik; portreyi de 48×48'lik ızgaraya çevirip aynaladık.

Yol boyunca en çok uğraştıran hatalar da kendi içinde eğlenceliydi. İlk sürümde ağaç hiç büyümüyordu, çünkü gövdenin ucu büyüyen uçlar listesine eklenmemişti. Bir sonraki denemede gövde, sallanma hesabındaki bir işaret hatası yüzünden 600 piksel sola kaçtı. Karga da bir süre fındığa hiç ulaşamadı: gagası fındığa değsin diye hedefi kaydırınca her karede yön değiştirip havada titriyordu.

Son turlar tamamen denge ayarıydı. Boss önce çok zordu, kolaylaştırdık, sonra bir tık geri zorlaştırdık. Kargalar sincaba çarptığında oyun haksız hissettirdiği için artık sadece fındık çalıyorlar. Fındık toplama da sonunda yaklaşık %18 zorlaştı.
