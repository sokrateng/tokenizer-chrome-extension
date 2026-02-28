# ⚡ Tokenizer — Token & Maliyet Analiz Chrome Eklentisi

LLM API token analizi ve maliyet hesaplama aracı. 5 provider, 22 model destekli Chrome eklentisi.

## Özellikler

- **5 AI Provider:** OpenAI, Anthropic, Google, DeepSeek, xAI
- **22 Model:** GPT-4.1, Claude Opus 4.5, Gemini 2.5 Pro, DeepSeek R1, Grok 3 ve daha fazlası
- **Ayrı Sistem Prompt Analizi:** System prompt'un her istekte tükettiği token maliyetini ayrı takip
- **Gerçek Zamanlı Token Sayımı:** BPE-benzeri tokenizasyon ile anlık token hesaplama
- **Görsel Token Ayrıştırma:** Renk kodlu token görselleştirme
- **Maliyet Projeksiyon:** İstek başı, 1K, 10K, 100K istek maliyeti
- **22 Model Karşılaştırması:** Tüm modelleri tek tabloda sıralayıp karşılaştırma
- **Chrome Storage:** Tercihler kalıcı olarak saklanır

## Kurulum

1. Bu repoyu klonlayın veya ZIP olarak indirin
2. Chrome'da `chrome://extensions` adresine gidin
3. Sağ üstten **Developer mode** açın
4. **Load unpacked** → `tokenizer-ext` klasörünü seçin

## Dosya Yapısı

```
tokenizer-ext/
├── manifest.json      # Chrome Extension Manifest V3
├── popup.html/js      # Mini popup panel (420px)
├── app.html/js        # Tam ekran analiz sayfası
├── models.js          # 5 provider, 22 model verisi
├── tokenizer.js       # BPE-benzeri token hesaplama
└── icons/             # 16/32/48/128px ikonlar
```

## Fiyatlar

Şubat 2026 güncel fiyatları kullanılmaktadır ($/1M token).

## Lisans

MIT
