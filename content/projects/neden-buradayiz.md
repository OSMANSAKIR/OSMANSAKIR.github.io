---
title: "Neden Buradayız?"
description: "Bu Websitesinin yapımına dair."
date: "2026-07-07"
tag: "Web Geliştirme"
image: "/projects/neden-buradayiz.png"
type: "case-study"
draft: false
---

# Bilgi

Yaklaşık 3 haftadır üstünde durduğum web siteme hoşgeldiniz. Bu websitesini; kendimi daha iyi tanıtmak, çalışamalarımı ve araştırmalarımı paylaşmak, aynı zamanda da bazı projelerim ve merakım için veri elde etmek için oluşturdum. Bu websitesindeki yazıları resmiyetten kaçıp tamamen doğal bir şekilde yazacağım ve AI'dan olabildiğince az faydalanacağım.

Site 5 farklı bölümden oluşuyor. Bunlar: yaptığım projeleri göstermek için projeler sayfası, deneyimlerimi ve yetkinliklerimi paylaşacabileceğim deneyim sayfası, herhangi bir dikkatimi çeken konu ile alakalı düşüncelerimi paylaşacağım blog sayfası, ufak oyunlar oynayabileceğiniz demo sayfası ve benimle iletişime geçebileceğiniz iletişim sayfası.


![İlk Tasarım Taslağı](/projects/figma-taslak.jpg) ![Logo illüstrasyonu](/projects/illustrasyon.jpg)

# Tasarım

Tasarım kısmında sitenin olabildiğince minimalist ama olabildiğince de göze hitap edebilmesini amaçladım. Açıkçası web sitesinin tasarımını yapay zekaya yaptırarak kolaya kaçmak istemedim. Onun yerine tasarımı planlayarak adım adım ilerlemek istedim. Bunun için de **Figma** ve **Adobe Illustrator** kullanarak hem taslağı hem de bazı vektörel çizimleri hazırladım. Kart ve fotoğraf karelerinde köşeler için squircle oranını korudum. Squircle oranı tam kare ile dairenin ortasında olan geometrik bir şekildir. Pill navigation bar tasarımını ise liquid glass efekti vermeye çalıştım. Aynı şekilde anasayfadaki görmüş olduğunuz kart tasarımları tasarımları da gerçek kart hissi uyandırmasını istediğim için hover ile etkileşime geçince kendi aralarında kayıyor. Başlıklar da aynı şekilde fare üstüne geldiği zaman dalgalanma+kromatik bir etki yaratıyor.

<video autoplay loop muted width="1920" height="1080">
  <source src="/projects/dalgalanmaloop.mp4" type="video/mp4">
</video>

# Teknik

Teknik kısmında daha önceden de deneyimimin olduğu Next.js, React ve Tailwind CSS kullanarak temel yapıyı oluşturup daha sonrasında istediğim stil ve animasyonlar için Figma üzerinden yapmış olduğum taslağı Claude Code yardımı ile tamamladım.

## Frontend

- Next.js 15 (framework)
- React 19 (UI kütüphanesi)
- TypeScript (tip güvenliği)

## Stil ve Animasyon

- Tailwind CSS (stillendirme)
- Framer Motion (animasyonlar)

## İçerik Yönetimi

- Markdown (yazı formatı)
- gray-matter (metadata okuma)
- marked (Markdown → HTML)

## Tasarım

- Figma (UI tasarımı)