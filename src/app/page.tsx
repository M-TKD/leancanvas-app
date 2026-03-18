"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import {
  Sparkles,
  LayoutGrid,
  Users,
  Map,
  Bot,
  Mic,
  Download,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";

const FEATURES = [
  {
    icon: Bot,
    title: "AI壁打きパートナー",
    desc: "「その課題は本当ですか？」AIがソクラテス式の質問で思考を深める",
    color: "bg-indigo-100 text-indigo-600",
  },
  {
    icon: LayoutGrid,
    title: "リーンキャンバス",
    desc: "複数の顧客セグメントに対応した9ブロックのキャンバスをAIと作成",
    color: "bg-sky-100 text-sky-600",
  },
  {
    icon: Users,
    title: "ペルソナ設計",
    desc: "エピソード・インサイトなど深い顧客理解を構造化",
    color: "bg-violet-100 text-violet-600",
  },
  {
    icon: Map,
    title: "カスタマージャーニー",
    desc: "5ステージ×6行の詳細マップをキャンバスと連携して作成",
    color: "bg-amber-100 text-amber-600",
  },
  {
    icon: Mic,
    title: "音声入力対応",
    desc: "話すだけでAIが整理。ブレインストーミングも自然な対話で",
    color: "bg-emerald-100 text-emerald-600",
  },
  {
    icon: Download,
    title: "PDF・スライド出力",
    desc: "完成したコンセプトシートをPDF・PowerPoint形式でエクスポート",
    color: "bg-rose-100 text-rose-600",
  },
];

const STEPS = [
  { step: 1, label: "リーンキャンバス", desc: "ビジネスモデルの全体像を構造化" },
  { step: 2, label: "ペルソナ設計", desc: "ターゲット顧客の人物像を具体化" },
  { step: 3, label: "カスタマージャーニー", desc: "顧客体験の全プロセスを可視化" },
];

export default function LandingPage() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="border-b border-slate-100 px-6 py-4 flex items-center justify-between max-w-6xl mx-auto">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
            <Sparkles size={16} className="text-white" />
          </div>
          <span className="text-base font-bold text-slate-800">ConceptFlow</span>
        </div>
        <Button onClick={() => router.push("/dashboard")} size="sm">
          ダッシュボードへ
          <ArrowRight size={14} />
        </Button>
      </header>

      {/* Hero */}
      <section className="max-w-4xl mx-auto px-6 py-24 text-center">
        <div className="inline-flex items-center gap-2 bg-indigo-50 text-indigo-700 text-xs font-semibold px-3 py-1.5 rounded-full mb-8">
          <Sparkles size={12} />
          日本語ファーストのAIビジネス設計ツール
        </div>
        <h1 className="text-4xl md:text-5xl font-bold text-slate-900 leading-tight mb-6">
          アイデアを、
          <span className="text-indigo-600">ビジネスコンセプト</span>
          に育てる
        </h1>
        <p className="text-lg text-slate-600 mb-10 max-w-2xl mx-auto leading-relaxed">
          AIと対話しながら、リーンキャンバス・ペルソナ設計・カスタマージャーニーを
          一つの流れで構築。音声入力にも対応した、新規事業担当者とスタートアップ創業者のための設計ツール。
        </p>
        <div className="flex gap-3 justify-center">
          <Button size="lg" onClick={() => router.push("/dashboard")}>
            無料で始める
            <ArrowRight size={16} />
          </Button>
        </div>
      </section>

      {/* Flow */}
      <section className="bg-slate-50 py-16">
        <div className="max-w-4xl mx-auto px-6">
          <h2 className="text-2xl font-bold text-slate-800 text-center mb-10">
            3ステップで完成するビジネスコンセプト
          </h2>
          <div className="flex items-center gap-4 justify-center flex-wrap md:flex-nowrap">
            {STEPS.map((s, i) => (
              <div key={s.step} className="flex items-center gap-4">
                <div className="text-center">
                  <div className="w-14 h-14 rounded-2xl bg-indigo-600 text-white flex flex-col items-center justify-center mx-auto mb-3">
                    <span className="text-xs opacity-60">Step</span>
                    <span className="text-lg font-bold leading-none">{s.step}</span>
                  </div>
                  <p className="text-sm font-semibold text-slate-700">{s.label}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{s.desc}</p>
                </div>
                {i < STEPS.length - 1 && (
                  <ArrowRight size={20} className="text-slate-300 shrink-0 hidden md:block" />
                )}
              </div>
            ))}
          </div>
          <div className="mt-8 text-center">
            <div className="inline-flex items-center gap-2 text-sm text-slate-500">
              <CheckCircle2 size={14} className="text-emerald-500" />
              3つのフレームが自動連携 — セグメント情報がペルソナ・ジャーニーに引き継がれる
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-5xl mx-auto px-6 py-20">
        <h2 className="text-2xl font-bold text-slate-800 text-center mb-12">
          他のツールにない特徴
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURES.map((f) => {
            const Icon = f.icon;
            return (
              <div
                key={f.title}
                className="p-5 rounded-2xl border border-slate-100 hover:border-slate-200 hover:shadow-sm transition-all"
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-4 ${f.color}`}>
                  <Icon size={18} />
                </div>
                <h3 className="text-sm font-semibold text-slate-800 mb-1.5">{f.title}</h3>
                <p className="text-xs text-slate-500 leading-relaxed">{f.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-indigo-600 py-16 text-center">
        <h2 className="text-2xl font-bold text-white mb-4">
          今すぐアイデアを形にしよう
        </h2>
        <p className="text-indigo-200 mb-8 text-sm">
          無料で始められます。クレジットカード不要。
        </p>
        <Button
          size="lg"
          className="bg-white text-indigo-700 hover:bg-indigo-50 font-bold"
          onClick={() => router.push("/dashboard")}
        >
          プロジェクトを作成する
          <ArrowRight size={16} />
        </Button>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-100 py-6 text-center text-xs text-slate-400">
        © 2025 ConceptFlow. AIと一緒に、ビジネスコンセプトを設計する。
      </footer>
    </div>
  );
}
