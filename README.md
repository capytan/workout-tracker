# Workout Tracker

筋トレの記録・管理を行う PWA アプリケーションです。

## 技術スタック

- **フロントエンド**: Next.js 16 (App Router) + React 19 + TypeScript
- **スタイリング**: Tailwind CSS v4 + shadcn/ui
- **バックエンド**: Supabase (PostgreSQL + Auth + RLS)
- **PWA**: @ducanh2912/next-pwa

## ローカル開発環境の起動手順

### 前提条件

- [Docker](https://www.docker.com/) がインストールされていること
- [Supabase CLI](https://supabase.com/docs/guides/cli) がインストールされていること

```bash
# Supabase CLI のインストール（macOS）
brew install supabase/tap/supabase
```

### 手順

#### 1. Supabase をローカルで起動

```bash
# apps/workout-tracker ディレクトリで実行
supabase start
```

起動後、ターミナルに API URL と anon key が表示されます。

#### 2. 環境変数の設定

```bash
# .env.local.example をコピー
cp .env.local.example .env.local
```

`supabase start` の出力値が `.env.local.example` のデフォルト値と異なる場合は `.env.local` を編集してください。

#### 3. Next.js アプリを起動

```bash
docker compose up
```

ブラウザで [http://localhost:3000](http://localhost:3000) を開くと動作確認できます。

> **Note**: 初回起動時は `npm install` が実行されるため少し時間がかかります。

### 停止手順

```bash
# Next.js コンテナの停止
docker compose down

# Supabase の停止
supabase stop
```

## 環境変数の設定方法

`.env.local.example` を `.env.local` にコピーして使用します。

| 変数名 | 説明 | デフォルト値（ローカル） |
|--------|------|------------------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase の API エンドポイント | `http://localhost:54321` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase の anon key（公開可） | Supabase CLI デフォルト値 |

> **重要**: `.env.local` は `.gitignore` の対象です。リポジトリにコミットしないでください。

## よく使うコマンド一覧

### Docker

```bash
# 開発サーバー起動（フォアグラウンド）
docker compose up

# 開発サーバー起動（バックグラウンド）
docker compose up -d

# コンテナ停止
docker compose down

# ログ確認
docker compose logs -f

# コンテナ内でコマンド実行
docker compose exec app sh
```

### Supabase CLI

```bash
# ローカル Supabase 起動
supabase start

# ローカル Supabase 停止
supabase stop

# 接続情報の確認
supabase status

# マイグレーション実行
supabase db push

# 型生成（TypeScript）
supabase gen types typescript --local > types/supabase.ts
```

### Next.js（コンテナ外から実行する場合）

```bash
# 開発サーバー起動
npm run dev

# ビルド
npm run build

# 型チェック
npm run type-check

# lint
npm run lint
```
