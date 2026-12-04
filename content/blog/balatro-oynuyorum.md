---
title: "Neden Balatro Oynuyorum?"
description: "Balatro kendisini nasıl oynattırıyor?"
date: "2026-08-23"
tag: "Oyun"
image: "/blog/Balatro-wallpaper.png"
type: "blog"
draft: false
---

# Balatro Nedir?

Kısaca Balatro roguelike deste oluşturma oyunudur. Oyunun genel amacı elimizdeki deste ile yapabildiğimiz kombinasyonları oluşturmak ve her rauntta geçmemiz gereken puana ulaşmaya çalışmaktır. Oyunun puan sistemi oynanan eldeki çip puanı ile çarpan puanının çarpımı ile oluşuyor. Kazandığımız her raunt başında bir miktar oyun içinde para kazanarak bu para ile desteye eklenecek yeni kartlar, Tarot kartları, spectral kartlar ve joker kartlar satın alabiliyoruz. Oyunda aldığımız joker kartları ile destemizin puanını daha da yükseltebiliyor, raunt başına aldığımız parayı artırabiliyor veya destemize kart ekleyip kart yok edebiliyoruz.

![Balatro Jokers](/blog/balatro-jokers.jpg)![Balatro Packages](/blog/balatro-packages.jpg)

# Neden Seviyorum?

Bu oyunu sevmemin 2 temel sebebi var. Bunlardan biri matematik sevgimden kaynaklanıyor. Oyun içerisinde beni en çok etkileyen olay elde ettiğimiz puanın **300** ile başlayıp **1.8e308**'e kadar (yani 308 basamaklı bir sayı) ilerleyebilmesi. Aslında oyun burada oyuncuya bir limit tanımıyor. Ulaşılabilecek son puanın bu sayı olmasının sebebi oyunun **64-bit floating-point** sayı sistemiyle tutması ve belirtilen skordan sonraki sayılar temsil edilemediği için skor yerine **naneinf** yazılıyor. Yani **NAN-E-INF Not A Number + E(\*10^ bilimsel gösterimi) + INFinity**. Elde ettiğimiz sayının büyüklüğünü tam olarak idrak edemesek de **evrendeki tüm atom sayısından fazla** olması çok etkileyici.

Diğer bir sebebi ise oyunun çok akıcı olup roguelike yapısından dolayı hızlıca yeniden başlamaya izin vermesi. Bu da oyuncuda sürekli yeni bir oyuna başlama hissi uyandırıyor. Ayrıca offline ve mobil cihazlarda da oynanabiliyor olması benim için metroda kaybettiğim zamanı en keyifli değerlendirme yolu oluyor.

<video controls width="1920" height="1080">
  <source src="/blog/balatro-video.mp4" type="video/mp4">
</video>

# Naneinf Videosu

Görmüş olduğunuz video benim internetten bulmuş olduğum bir seed (tüm oyunun belirlenmesini ve rastgeleliğin oluşumunu sağlayan metin veya sayısal kod) ile naneinf'e ulaşmış olduğum run'ın ekran kaydı. Başlarda anlaması biraz zor gözükebilir fakat mantık aslında çok basit. Yapmış olduğum joker kombinasyonu oyunun en çok tercih edilen kombinasyonu.

## Jokerler
### - Baron: Elde tutulan her papaz kartı mult skorunu 1.5x ile çarpar.
### - Blueprint: Sağında bulunan joker kartının özelliklerini kopyalar.
### - Mime: Elde tutulan kartların elde tutma özelliğini tekrar tetikler.
### - Brainstorm: En soldaki joker kartının özelliklerini kopyalar.

## Kart Yapısı
### - Çelik Kart: Elde tutulan çelik kartlar mult skorunu 1.5x ile çarpar.
### - Kırmızı Mühür: Kartı bir kere daha tetikler.


Destede duran her papaz bize **(((\*1.5(steel kart)\*1.5(baron jokeri)\*1.5(baron jokerini kopyalayan brainstorm)\*1.5(baron jokerini kopyalayan ikinci brainstorm))<sup>2</sup>(Kırmızı Mühür'ün tüm reaksiyonu yeniden tetiklemesi))<sup>2</sup>(mime jokeri ile yeniden reaksiyon))<sup>2</sup>(mime jokerini kopyalayan blueprint)** yani **1.5<sup>16</sup>** katsayı sağlıyor. **Elimizdeki total papaz sayısı da 56 olduğu için 16\*56 ile 1 olan mult skorumuz 896 kere 1.5 ile çarpılıyor (1\*1.5<sup>896</sup>)**. Tabii ki böyle bir joker destesine denk gelebilmek oldukça zor. Belki de 400 oyunumda 1 kere başıma gelebildi.

Biraz kafa karıştırıcı olsa da bir pixel roguelike bir oyunun size bunu sağlayabilmesi ve bu anı yakalamak insanı heyecanlandırıyor. Daha birçok kombinasyonun olduğu oyunda hâlâ yeni jokerler yeni challenge'lar peşindeyim.

![Balatro comparison](/blog/comparison.png)