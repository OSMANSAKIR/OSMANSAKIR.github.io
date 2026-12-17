---
title: "Pofu"
description: "iPhone ana ekranında yaşayan, uygulama açmadan yalnızca widget üzerinden bakılan açık kaynak bir cep hayvanı."
date: "2026-12-17"
tag: "Oyun / iOS Widget"
image: "/projects/pofu-wallpaper.png"
type: "case-study"
draft: false
---

# Bilgi

Okulda sıranın altında hayatta tutmaya çalıştığımız o anahtarlık oyuncaklarını hatırlıyor musunuz? **Pofu**, o hissi iPhone ana ekranına taşıdığım bir cep hayvanı. Açılacak bir uygulaması yok; oyunun tamamı widget'ın içinde. Besliyorsun, oynuyorsun, temizliyorsun. Bir gün unutursan çekip gidiyor.

[GitHub'da kaynak kod ve kurulum](https://github.com/OSMANSAKIR/pofu)

<video controls width="1440" height="1080" poster="/projects/pofu-promo-poster.jpg">
  <source src="/projects/pofu-promo-4x3.mp4" type="video/mp4">
</video>

# Nasıl oynanıyor

- **İlk gün bir yumurta.** Yumurta kendi renginde, yani içinden kimin çıkacağını rengi ele veriyor. Tek yapabildiğin onu ısıtmak; ısıtılan yumurtadan daha neşeli bir yavru çıkıyor.
- **Gece yarısı çatlıyor.** Sonra sırasıyla bebek (2–3. gün), genç (4–7. gün) ve yetişkin oluyor. Büyüdükçe kafasındaki detay da büyüyor: tek anten ikiye, sonra üç uzun antene çıkıyor.
- **Zamanla acıkıyor, sıkılıyor, kirleniyor.** Tokluk yaklaşık 12 saatte, neşe 16 saatte bitiyor; 4 saatte bir de etrafı kirletiyor. Telefon cebindeyken bile.
- **Tek dokunuşla bakılıyor.** Besle, oyna, temizle. Bir gün boyunca aç kalırsa gidiyor; geriye boş bir yuva ve "Yeni yumurta" düğmesi kalıyor.
- **Gece uyuyor.** 23:00 ile 07:00 arası uykuda.

![Ruh hâlleri: aç, sıkılmış, kirli, uykuda ve koyu temada mutlu](/projects/pofu-duygular.png)

# 9 karakter

Her yeni yumurtadan henüz tanışmadığın bir Pofu çıkıyor: Pofu, Mofu, Lofu, Tofu, Bofu, Zofu, Kofu, Nofu ve Rofu. Her birinin kendi rengi ve kafasında büyüyen kendi detayı var: tavşan kulakları, bir filiz, boynuzlar, antenler, kedi kulakları, bir tutam saç...

![9 Pofu](/projects/pofu-karakterler.png) ![Zofu yumurtadan yetişkine](/projects/pofu-zofu.png)

![Her karakter yumurtadan yetişkine](/projects/pofu-evrim.png)

# Her boyutta başka bir görünüm

- **Küçük:** Pofu ve Besle düğmesi. Yanındaki ikinci düğme o an neye ihtiyacı varsa o oluyor: kirliyse Temizle, değilse Oyna.
- **Orta:** Ruh hâli, üç gösterge ve üç eylem.
- **Büyük:** Yaptığın her şeyin günlüğü.
- **Ekstra büyük:** 14 günlük bakım serisi, bir sonraki acıkma saati ve kaç Pofu'yla tanıştığın.
- **Kilit ekranı ve Denetim Merkezi:** Telefonun kilidini açmadan Pofu'nun aç olup olmadığını görebiliyor, tek dokunuşla besleyebiliyorsun.

![Büyük widget, açık ve koyu tema](/projects/pofu-boyutlar.png)

# Kurulum

1. iPhone ya da iPad'inde iOS 26.4 veya üstü ve Claude uygulamasının en yeni sürümü olmalı. Widget'lar şu an Pro, Max ve Ultra planlarında beta olarak açık.
2. [GitHub'daki](https://github.com/OSMANSAKIR/pofu) **widget.js** ve **widget.json** dosyalarını Claude'a ver ve "Bunu ana ekran widget'ım yap" de.
3. Ana ekranına Claude'un "Widgets" widget'ını ekle ve Pofu'yu seç.

# Teknik

Pofu, Claude uygulamasının ana ekran widget'ı olarak çalışıyor (iOS 26.4 ve üstü). Widget birkaç yüz satırlık JavaScript ile yazılıyor, uygulama da onu SwiftUI ile ekrana çiziyor. Projeyi Claude Code yardımıyla geliştirdim.

- **Sunucu yok, arka planda çalışan bir şey yok.** Her gösterge son dokunuşun zamanından hesaplanıyor. Widget, ruh hâlinin ne zaman değişeceğini önceden hesaplayıp o anların görüntülerini hazırlıyor; bu yüzden uygulama kapalıyken de Pofu kendi kendine acıkıyor.
- **Her Pofu kodla çiziliyor.** Birkaç yuvarlatılmış dikdörtgen, daire ve tek bir yüz çizgisi. Hiç görsel dosyası yok.
- **Tanıtım videosu da kod.** Tek bir GSAP zaman çizelgesi, başsız Chrome'da kare kare çekiliyor ve ffmpeg ile videoya dönüşüyor. Müziği de kodla sentezlendi: elektrikli piyano akorları, fırçalı davullar, kalimba ve plak cızırtısı. Tempo, yumurta tam ölçü başında çatlayacak şekilde ayarlandı.

## Widget

- JavaScript (Claude widget çalışma ortamı)
- Phosphor Icons

## Video

- GSAP ve SVG
- Playwright ve ffmpeg

## Yayın

- [GitHub](https://github.com/OSMANSAKIR/pofu)
- MIT lisansıyla açık kaynak
