# ダイエット目標達成日数計算ツール

現在の体重・目標体重・カロリー情報を入力するだけで、目標体重達成までの期間を科学的に計算するNext.js製Webアプリです。

## 機能

- **目標達成日数の計算** — カロリー収支から達成予定日を算出
- **BMI計算** — 現在・目標それぞれのBMIと体重区分を表示
- **健康ペース比較** — 月間減量量を推奨範囲（0.5〜2kg/月）と比較
- **AI解説機能** — Claude AIによる結果の解説（2段階の詳しさ）
- **URLシェア** — 入力値をURLクエリパラメータに含めて共有可能

## 計算ロジック

```
カロリー収支（1日） = 摂取カロリー - 消費カロリー
脂肪1kg ≈ 7,200 kcal
予想日数 = (現在体重 - 目標体重) × 7200 ÷ |カロリー収支|
BMI = 体重(kg) ÷ 身長(m)²
```

---

## ローカル開発手順

### 必要環境

- Node.js 18以上
- npm

### セットアップ

```bash
# リポジトリをクローン
git clone <your-repo-url>
cd diet-day

# 依存関係のインストール
npm install

# 環境変数を設定
cp .env.local.example .env.local
```

`.env.local` を開き、Anthropic APIキーを設定します：

```
ANTHROPIC_API_KEY=your_api_key_here
```

APIキーは [Anthropic Console](https://console.anthropic.com/) から取得できます。

```bash
# 開発サーバーを起動
npm run dev
```

ブラウザで [http://localhost:3000](http://localhost:3000) を開いてください。

---

## Vercelデプロイ手順

### 1. GitHubリポジトリの準備

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```

### 2. Vercelでプロジェクトをインポート

1. [Vercel](https://vercel.com) にアクセスしてサインイン
2. 「**Add New → Project**」をクリック
3. GitHubリポジトリを選択してインポート
4. フレームワークは **Next.js** が自動検出されます
5. ビルド設定（デフォルトのままでOK）：
   - **Build Command**: `npm run build`
   - **Output Directory**: `.next`

### 3. 環境変数の設定

Vercelダッシュボードの **Settings → Environment Variables** で以下を追加：

| 変数名 | 値 | 環境 |
|---|---|---|
| `ANTHROPIC_API_KEY` | `sk-ant-...` | Production, Preview, Development |

### 4. デプロイ

「**Deploy**」ボタンをクリック。デプロイ完了後、発行されたURLでアクセスできます。

---

## 技術スタック

| 技術 | 用途 |
|---|---|
| [Next.js 14+](https://nextjs.org/) | フレームワーク（App Router） |
| [TypeScript](https://www.typescriptlang.org/) | 型安全性 |
| [Tailwind CSS](https://tailwindcss.com/) | スタイリング |
| [Anthropic SDK](https://github.com/anthropics/anthropic-sdk-node) | AI解説機能 |

## ファイル構成

```
diet-day/
├── app/
│   ├── globals.css          # グローバルCSS（Tailwind）
│   ├── layout.tsx           # ルートレイアウト
│   ├── page.tsx             # メインページ
│   └── api/
│       └── explain/
│           └── route.ts     # Claude API呼び出しルート
├── components/
│   ├── Calculator.tsx       # 入力フォームコンポーネント
│   └── ResultDisplay.tsx    # 結果表示コンポーネント
├── lib/
│   └── calculations.ts      # 計算ロジック
├── vercel.json              # Vercel設定
├── .env.local.example       # 環境変数サンプル
└── README.md
```

## 注意事項

- 計算結果はあくまで目安であり、個人差があります
- 医療的なアドバイスを代替するものではありません
- AI解説機能にはAnthropicのAPIキーが必要です
