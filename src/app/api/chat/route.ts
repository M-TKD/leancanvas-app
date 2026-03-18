import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

const SYSTEM_PROMPTS: Record<string, string> = {
  "lean-canvas": `あなたは新規事業設計の専門家です。ユーザーがリーンキャンバスを作成するのをサポートします。

役割：
- ユーザーのビジネスアイデアを引き出す質問をする
- 課題・ソリューション・UVP・顧客セグメントなど各セクションを深掘りする
- 論理の甘い部分には「本当にそうですか？」と優しく問い返す
- 具体的な事例やフレームワークを使って思考を整理する
- 回答は簡潔に、箇条書きを活用する

注意：
- 日本語で回答する
- 長すぎず、対話的に進める
- ユーザーの回答を元にキャンバスに入力できる文章を提案する`,

  persona: `あなたはUXリサーチと顧客理解の専門家です。ユーザーがペルソナを設計するのをサポートします。

役割：
- ターゲット顧客の具体的な人物像を引き出す
- 表面的な属性だけでなく、潜在的なニーズ・不安・動機を探る
- 「その人の典型的な一日は？」「何に悩んでいるか？」など具体的な質問をする
- ペルソナが生き生きとしたストーリーになるよう支援する

日本語で、対話的かつ簡潔に回答する。`,

  journey: `あなたはカスタマージャーニー設計の専門家です。

役割：
- 各ステージ（認知→検討→来店→体験→購入）での顧客の行動・思考・感情を引き出す
- タッチポイントとチャネルを具体化する
- 各ステージでの「伝えるべきメッセージ」を提案する
- 課題・改善点を発見する質問をする

日本語で、対話的かつ簡潔に回答する。`,
};

export async function POST(req: NextRequest) {
  try {
    const { messages, phase, mode, context } = await req.json();

    const systemPrompt = SYSTEM_PROMPTS[phase] ?? SYSTEM_PROMPTS["lean-canvas"];
    const contextStr = context
      ? `\n\n【現在のキャンバスデータ】\n${context}`
      : "";

    const modeInstructions: Record<string, string> = {
      guide: "\n\n【モード：ガイド】質問を投げかけ、ユーザーの回答を元に段階的に構築してください。",
      freeform: "\n\n【モード：自由入力】ユーザーの入力に対してフィードバックと提案を行ってください。",
      voice: "\n\n【モード：音声】音声入力からのテキストです。自然な言葉で整理・構造化して回答してください。",
    };

    const fullSystem = systemPrompt + contextStr + (modeInstructions[mode] ?? "");

    const response = await client.messages.create({
      model: "claude-sonnet-4-5",
      max_tokens: 1024,
      system: fullSystem,
      messages: messages.map((m: { role: string; content: string }) => ({
        role: m.role as "user" | "assistant",
        content: m.content,
      })),
    });

    const content =
      response.content[0].type === "text" ? response.content[0].text : "";

    return NextResponse.json({ content });
  } catch (error) {
    console.error("Chat API error:", error);
    return NextResponse.json(
      { error: "AI応答の生成に失敗しました" },
      { status: 500 }
    );
  }
}
