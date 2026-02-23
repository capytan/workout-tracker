# PWA アイコン

このディレクトリに PWA 用のアイコン画像を配置してください。

## 必要なアイコン

| ファイル名 | サイズ | 用途 |
|---|---|---|
| `icon-192x192.png` | 192x192px | Android ホーム画面アイコン (maskable) |
| `icon-512x512.png` | 512x512px | スプラッシュスクリーン・ストア |

## アイコン生成方法

1. 元画像（最低 512x512px の PNG または SVG）を用意する
2. 以下のツールで各サイズに変換する:

### 方法 A: [PWA Builder](https://www.pwabuilder.com/imageGenerator)
- 画像をアップロード → 各サイズを一括生成

### 方法 B: sharp (Node.js)
```bash
npm install -g sharp-cli
sharp -i your-icon.png -o icon-192x192.png resize 192 192
sharp -i your-icon.png -o icon-512x512.png resize 512 512
```

### 方法 C: ImageMagick
```bash
convert your-icon.png -resize 192x192 icon-192x192.png
convert your-icon.png -resize 512x512 icon-512x512.png
```

## Maskable アイコンについて

`icon-192x192.png` は `"purpose": "maskable"` として設定されています。
Maskable アイコンはコンテンツが中心 80% に収まるよう作成してください。
参考: https://web.dev/maskable-icon/
