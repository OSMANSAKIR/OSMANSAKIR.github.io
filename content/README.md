# İçerik ekleme

Kod dokunmadan blog yazısı / proje / deneyim eklemek için ilgili klasöre
bir `.md` dosyası bırak:

- `content/blog/benim-yazim.md`
- `content/projects/proje-adi.md`
- `content/experience/sirket-adi.md`

Dosya adı slug olur (URL'de görünür, örn. `/blog/benim-yazim`).

## Frontmatter alanları

```md
---
title: "Yazı başlığı"
description: "Kart üzerinde görünen kısa özet (1-2 cümle)."
date: "2026-06-22"
tag: "Oyun Teorisi"
image: "/blog/benim-yazim-cover.jpg"
type: "case-study"
draft: false
---

Buradan sonrası yazının gövdesi. Normal markdown kullanabilirsin:
**kalın**, *italik*, [link](https://example.com), listeler vb.
```

| Alan | Zorunlu | Açıklama |
|---|---|---|
| `title` | evet | Kart ve sayfa başlığı |
| `description` | önerilir | Kartta görünen kısa özet |
| `date` | önerilir | `YYYY-MM-DD`, en yeni en üstte sıralanır |
| `tag` | hayır | Kartta başlığın altında görünen küçük gri etiket (örn. "Brand Design") |
| `image` | hayır | `/public` altındaki görsel yolu, örn. görseli `public/blog/cover.jpg`'e koyup `image: "/blog/cover.jpg"` yaz |
| `type` | hayır | `case-study` (varsayılan, sitede kendi sayfası olur) veya `snapshot` (sadece dış bağlantıya giden kart, ok işareti ↗ ile) |
| `externalUrl` | `type: snapshot` ise zorunlu | Kartın gideceği dış link |
| `draft` | hayır | `true` yaparsan yazı yayınlanmaz, sende kalır — yazarken kullan |

`type: case-study` olan yazılarda `---` altındaki markdown gövdesi
`/blog/[slug]` gibi kendi sayfasında render edilir. `type: snapshot`
olanlarda gövde kullanılmaz, kart direkt `externalUrl`'e gider.

Örnek dosyalar (`draft: true` olduğu için sitede görünmezler, kopyalayıp
kendi yazını yazabilirsin):

- `content/blog/_ornek.md`
- `content/projects/_ornek.md`
- `content/experience/_ornek.md`

## İki dil (TR / EN) — blog, proje ve deneyim

Her yazı **iki dosya** ister:

- `content/blog/yazi-adi.md` — Türkçe (asıl dosya)
- `content/blog/yazi-adi.en.md` — İngilizce (aynı slug, `.en` ekli)

Projeler ve deneyimler de aynı şekilde. Sitede sağ üstteki TR/EN'e göre
otomatik seçilir. İngilizce dosya yoksa Türkçesi gösterilir (yani EN'i sonra
da ekleyebilirsin). `.en.md` içinde `title`, `description` ve `tag`'i de
İngilizce yaz; `date` ve `image` Türkçe dosyayla aynı kalsın.

Ana sayfa akışında sadece blog, proje ve demolar görünür — deneyimler yalnızca
`/experience` sayfasında listelenir.

## Deneyim (Experience)

Deneyimler sadece kart olarak listelenir; tıklanınca açılan detay sayfası yok
(detaylar mülakatta anlatılmak üzere). Kartta görünenler: `image` (logo),
`tag` (kurum), `title` (rol) ve `period`.

| Alan | Açıklama |
|---|---|
| `period` | Kartta görünen tarih aralığı. Aylar dile göre yazılır: TR dosyada "Eylül 2020 – Temmuz 2025", EN dosyada "September 2020 – July 2025" |

Gövde metni ve `gallery` dosyada kalabilir ama sitede gösterilmez. Eski detay
sayfasının kodu `~/website-originals/kaldirilan-kod/` klasöründe duruyor.

## Görseller

Siteye koyduğun görselin uzun kenarı en fazla 3840px (4K) olsun; daha
büyüğü ekranlarda fark yaratmaz, sadece sayfayı yavaşlatır. Orijinal büyük
dosyaları ve `.ai` kaynaklarını `~/website-originals/` altında tut — `public/`
içindeki her dosya internette herkese açık yayınlanır.
