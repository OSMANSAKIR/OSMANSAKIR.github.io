---
title: "Kozmik Fındık nasıl yapıldı?"
date: "2026-12-05"
---

# Fikir

Bir sincap, bir fidan ve bir fındık. Başlangıç noktası buydu: Karadeniz'in fındığından uzaya kadar uzanan bir ağaç. Sincap fındık topladıkça ağaç büyüyor, ağaç büyüdükçe gökyüzü kararıyor, yıldızlar çıkıyor ve sonunda atmosferin en üst katmanına, ekzosfere varıyorsun. Orada seni kozmik fındık bekliyor.

Oyunu tek seferde değil, oynadıkça değiştirerek tur tur geliştirdim. İlk sürümde sadece sincap, ağaç ve zamanlama kutusu vardı. Sonra her turda oynayıp neyin eksik, neyin sinir bozucu olduğunu not ettim. Büyüme çok hızlıydı, yaklaşık 100 fındıkta bitecek şekilde yavaşlattım. Kaçırılan fındıklar düşsün ve puan vermesin istedim, kutunun içine yeşil bir hedef alanı ekledim. Ardından sincabı süpürgesiyle kovalayan nine, fındık çalan kargalar, kombo, nadir altın ve elmas fındıklar, şapka, kravat, atkı gibi aksesuarlar geldi. Sonra tepede bir boss savaşı ve uçan sincap olarak yere süzülme ekledim. En son her atmosfer katmanına kendi tehlikesini, dallara farklı ödül ve riskler verdim, oyunu itch.io ve GamePix için ayrı bir sürüm olarak paketledim ve telefonda da oynanabilir hale getirdim.

# Nasıl oynanıyor?

- W A S D ile sincap dallarda geziyor. Bir fındığın yanına gelince üstünde bir kutu çıkıyor; gidip gelen çubuğu yeşil alanda durdurmak için BOŞLUK'a basıyorsun. Ortadaki açık yeşil şerit tam isabet sayılıyor ve %30 daha fazla büyütüyor.
- Telefonda ya da tablette sol yarıda sürükleyerek yürüyorsun (parmağının altında bir çubuk beliriyor), sağ yarıya dokunarak çubuğu durduruyorsun; telefon dikken oyunun altında bir kumanda çıkıyor. Süzülürken de sürükleyerek yön veriyor, aşağı çekip dalıyor, yukarı itip yavaşlıyorsun.
- Ağaç yükseldikçe yeşil alan daralıyor, çubuk hızlanıyor. Altın fındık dört fındık değerinde ama daha zor. Elmas fındık on sekiz fındık değerinde ve yeşil alanı neredeyse bir çizgi kadar.
- Arka arkaya tutturduğun her fındık büyümeye %5 ekliyor, en fazla %50'ye kadar. Bu çarpan, fındık sayısının altında sürekli görünüyor.
- Nine başta ağacın dibine geliyor ve süpürgesinin yetiştiği her şeyi yakalıyor. Ondan kurtulsan da menzilindeysen terliğini fırlatıyor.
- Kargalar ağaç büyüdükçe çoğalıyor (en fazla dört) ve fındıklarını kapıp kaçıyor.
- Dallar üç türlü. Yapraklı dallar normal. Çiçekli dallarda fındık daha sık çıkıyor ama kargalar önce oraya gidiyor. Kuru dallarda altın fındık ihtimali %35, elmasınki %5; ama üstünde 1,8 saniyeden fazla durursan dal çatırdayıp seni silkeliyor.
- Her katmanın tek bir tehlikesi var, tehlikeler üst üste binmiyor:
  - Troposfer: kuru dallar.
  - Stratosfer: rüzgâr. Önce hangi yönden geleceği belli oluyor, sonra seni dal boyunca itiyor.
  - Mezosfer: yağmurlu bir fırtına. Yıldırımın düşeceği yer 1,1 saniye önceden işaretleniyor; kaçmazsan çarpıyor ve oradaki fındıkları da yakıyor.
  - Termosfer: göktaşları. Geldikleri yol önceden gösteriliyor, senin o anki yerine doğru uçuyorlar.
- Ekzosferde kozmik fındık uyanıyor. Tepede süzülüp üstüne yanan kabuklar fırlatıyor, sonra bir dala konup birkaç saniye bekliyor. Onu dört kez yakalaman gerekiyor; canı yarıya inince ikişer kabuk atmaya başlıyor.
- Sonra sincap fındığı kapıp ağacın tepesinden atlıyor ve uçan sincap gibi aşağı süzülüyor: A/D ile yön veriyor, S ile dalıyor, W ile yavaşlıyor. Dalıştan W ile çıkınca kazandığı hız öne doğru bir süzülmeye dönüyor. Yolda kargalara, yıldırıma ya da rüzgâra yakalanabiliyorsun.
- Yere yaklaşınca fındığı bırakıyor, fındık öne düşüp sekiyor. Sincap da paraşütçü gibi üç pozla doğrulup iki ayak üstüne iniyor ve fındığın yanına oturuyor. Yere bastığın an süren duruyor.
- Her oyunda sincabın kürk rengi değişiyor: kızıl, beyaz, siyah, gri, kahverengi, açık kahve ve koyu kahve. Altın sincap ise %2 ihtimalle çıkıyor. Sol alttaki portre de kürküne ve topladığın aksesuarlara göre değişiyor.

![Sol alttaki portre: sekiz kürk rengi ve farklı aksesuarlar](/demos/cosmic-hazelnut-portraits.png)

# Teknik

Oyunda tek bir hazır resim ya da ses dosyası yok; her şey kodla çiziliyor ve anlık sentezleniyor.

## Görüntü

- Dünya 384×216 piksellik küçük bir canvas'a çiziliyor; oyundaki bir birim tam olarak bir piksel.
- Kamera ise piksel piksel atlamıyor. Dünya kameranın tam piksel konumuna göre çiziliyor, sonra 4 kat büyütülürken kameranın küsuratı kadar kaydırılıyor. Böylece kaydırma çeyrek piksel adımlarla akıyor ama çizimler kendi piksel ızgarasında kalıyor.
- Sprite'lar metin satırları olarak yazılı: her karakter paletteki bir renge karşılık geliyor. Tarayıcı bunları ilk kullanıldıklarında küçük canvas'lara çizip önbelleğe alıyor. Kürk renkleri altı karakterin rengini değiştirerek, aksesuarlar da üç renk karakteriyle beşer farklı renge boyanıyor.
- Süzülme, dalış ve iniş pozları her biri kendi kutusu ve gövde merkeziyle tanımlı; şapka ve atkı her pozda doğru yere oturuyor.
- Arka plan ve hava (gökyüzü geçişi, fırtına bulutları, jet akımı çizgileri, yağmur, yıldırım, göktaşı yağmuru, kutup ışıkları ve bahçe) sadece dikdörtgen doldurmayla ya da bir kez çizilip saklanan küçük resimlerle çiziliyor. Katmanlar yüksekliğe göre birbirine karışıyor, aralarında sert bir sınır yok. Rastgelelik sabit bir tohumdan geldiği için her şey her seferinde aynı yere düşüyor.
- HUD'daki yükseklik gerçek atmosfer katmanlarına göre ölçekleniyor: troposfer 12 km, stratosfer 50 km, mezosfer 85 km, termosfer 600 km.

## Ağaç

- Ağaç, düğümlerden ve onları bağlayan dallardan oluşan bir grafik. Yakaladığın her fındık bir "büyüme bütçesi" bırakıyor ve bu bütçe uçlardaki dallara dağıtılıyor.
- Bir dalın ne kadar uzayabileceği tepeye olan uzaklığına bağlı; bu yüzden ağaç aşağıda geniş, yukarıda sivri. Gövdenin kalınlığı da bir dalın üstünde kaç dal taşıdığından hesaplanıyor.
- Her yan dal doğduğu anda türünü alıyor (yapraklı, çiçekli ya da kuru) ve o dalın bütün parçaları bu türü paylaşıyor. Gövdede kabuk oyukları ve budaklar, dalların üstünde ışık, altında gölge var; hepsi dünyaya bağlı, kamera kaydıkça yerinde duruyor.
- Sincap serbestçe uçmuyor, bu grafiğin üzerinde yürüyor. Bir çatala geldiğinde bastığın yöne en çok uyan dalı seçiyor.

## Ses

- Müzik Web Audio ile anlık üretiliyor. Arkada 80–88 BPM'lik sakin, 16 ölçülük özgün bir döngü çalıyor: yedili akorlarla yavaşça açılıp kapanan bir pad, üçgen dalgalı bir müzik kutusu arpeji ve seyrek bir melodi. Hepsi yumuşak bir alçak geçiren filtreden geçiyor.
- Ağaç yükseldikçe melodi, ikinci ses ve hafif davullar sırayla katılıyor; tempo neredeyse hiç değişmiyor. Nine yaklaştığında ve boss savaşında altta alçak bir kalp atışı açılıyor.
- Rüzgârın uğultusu, yıldırımın önce cızırtısı sonra gök gürültüsü, göktaşının ıslığı, kuru dalın çatırtısı ve uçan terlik de aynı motorda anlık sentezleniyor.

## Karşılaştırma

- Bitirdiğinde süren, diğer oyuncuların süreleriyle bir dağılım grafiğinde karşılaştırılıyor. Şu an eğri, oyunun kendi büyüme kurallarıyla simüle edilmiş 400 oyuncudan oluşuyor; hava tehlikelerinin geri attığı süreler de hesapta. Gerçek sonuçlar toplandıkça eğri onlarla değişecek.

# Süreç

Yol boyunca en çok uğraştıran hatalar da kendi içinde eğlenceliydi. İlk sürümde ağaç hiç büyümüyordu, çünkü gövdenin ucu büyüyen uçlar listesine eklenmemişti. Bir sonraki denemede gövde, sallanma hesabındaki bir işaret hatası yüzünden 600 piksel sola kaçtı. Karga da bir süre fındığa hiç ulaşamadı: gagası fındığa değsin diye hedefi kaydırınca her karede yön değiştirip havada titriyordu.

Sonraki turlar çoğunlukla denge ayarıydı. Boss önce çok zordu, kolaylaştırdım, sonra birkaç tık geri zorlaştırdım. Kargalar tırmanırken sincaba çarptığında oyun haksız hissettirdiği için orada sadece fındık çalıyorlar; süzülürken ise önüne çıkıyorlar. Fındık toplama da sonunda yaklaşık %18 zorlaştı.

Son turda ilk denemede bütün hava tehlikelerini birlikte koymuştum; göktaşı, yağmur ve rüzgâr aynı anda gelince oyun karmaşıklaşıyordu. Her katmana tek bir tehlike verince hem okunur oldu hem de her katmanın kendi karakteri çıktı. İnişte de fındık sincabın altından yanına bir anda ışınlanıyor, kamera da kısa bir an sıçrıyordu. Fındığı yere yaklaşırken bırakıp sincaba üç pozluk bir iniş verince o an akıcı hale geldi.
