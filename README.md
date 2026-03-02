# ConceptFlow

AIと対話しながら、**リーンキャンバス・ペルソナ設計・カスタマージャーニー**を一気通貫で構築するビジネスコンセプト設計アプリ。

## 特徴

- **AI壁打きパートナー** — ガイドモード・自由入力・音声入力の3モード
- **3フレーム連携** — リーンキャンバス → ペルソナ → カスタマージャーニーがデータ連携
- **音声入力対応** — Web Speech API（Chrome）でマイク入力
- **PDF / PowerPoint エクスポート**
- **関連資料アップロード** — AIが資料を参照して入力支援
- **日本語ファースト** — 全UI・AI応答が日本語対応

## セットアップ

```bash
npm install
cp .env.example .env.local
# .env.local に ANTHROPIC_API_KEY を設定
npm run dev
```

## 画面構成

```
/                              ランディングページ
/dashboard                     プロジェクト一覧
/projects/[id]/lean-canvas     リーンキャンバス（Step 1）
/projects/[id]/persona         ペルソナ設計（Step 2）
/projects/[id]/journey         カスタマージャーニー（Step 3）
/projects/[id]/materials       関連資料管理
/projects/[id]/export          PDF・スライドエクスポート
```

## Tech Stack

- **Next.js 16** (App Router) + TypeScript + Tailwind CSS
- **Anthropic Claude API** (AI対話)
- **Web Speech API** (音声入力)
- **localStorage** (MVP データ保存 → Supabase移行予定)

## ロードマップ

- [ ] Supabase認証・DBへの移行
- [ ] @react-pdf/renderer による本格PDF出力
- [ ] pptxgenjs による本格スライド出力
- [ ] ペルソナ写真のAI生成
- [ ] チーム共有機能
- [ ] 関連資料のAI解析（RAG）
