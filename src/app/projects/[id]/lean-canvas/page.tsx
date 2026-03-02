"use client";

import { useParams } from "next/navigation";
import { useState, useEffect, useCallback } from "react";
import { LeanCanvasData, CustomerSegment } from "@/types";
import { getLeanCanvas, saveLeanCanvas } from "@/lib/store";
import { TopBar } from "@/components/layout/TopBar";
import { AIChatPanel } from "@/components/ai/AIChatPanel";
import { CanvasCell } from "@/components/canvas/CanvasCell";
import { Button } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/Textarea";
import { Plus, Trash2, Bot } from "lucide-react";
import { cn } from "@/lib/utils";

function uid() {
  return Math.random().toString(36).slice(2, 8);
}

export default function LeanCanvasPage() {
  const params = useParams();
  const projectId = params.id as string;

  const [data, setData] = useState<LeanCanvasData | null>(null);
  const [activeSegment, setActiveSegment] = useState<string>("");
  const [showAI, setShowAI] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const d = getLeanCanvas(projectId);
    setData(d);
    if (d.segments.length > 0) setActiveSegment(d.segments[0].id);
  }, [projectId]);

  const save = useCallback(
    (updated: LeanCanvasData) => {
      setSaving(true);
      saveLeanCanvas(projectId, updated);
      setTimeout(() => setSaving(false), 800);
    },
    [projectId]
  );

  const update = (patch: Partial<LeanCanvasData>) => {
    if (!data) return;
    const next = { ...data, ...patch };
    setData(next);
    save(next);
  };

  const updatePerSegment = (
    field: "problems" | "customerSegmentDetails",
    segId: string,
    value: string
  ) => {
    if (!data) return;
    const next = {
      ...data,
      [field]: { ...data[field], [segId]: value },
    };
    setData(next);
    save(next);
  };

  const addSegment = () => {
    if (!data) return;
    const seg: CustomerSegment = { id: uid(), name: `セグメント${data.segments.length + 1}` };
    const next = { ...data, segments: [...data.segments, seg] };
    setData(next);
    setActiveSegment(seg.id);
    save(next);
  };

  const removeSegment = (id: string) => {
    if (!data) return;
    const next = { ...data, segments: data.segments.filter((s) => s.id !== id) };
    if (activeSegment === id)
      setActiveSegment(next.segments[0]?.id ?? "");
    setData(next);
    save(next);
  };

  const renameSegment = (id: string, name: string) => {
    if (!data) return;
    const next = {
      ...data,
      segments: data.segments.map((s) => (s.id === id ? { ...s, name } : s)),
    };
    setData(next);
    save(next);
  };

  if (!data) return null;

  const seg = data.segments.find((s) => s.id === activeSegment);

  return (
    <div className="flex flex-col h-full">
      <TopBar
        title="リーンキャンバス"
        subtitle="ビジネスモデルの全体像を構造化"
        actions={
          <div className="flex items-center gap-2">
            {saving && <span className="text-xs text-slate-400">保存中...</span>}
            {!saving && <span className="text-xs text-emerald-500">保存済み</span>}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowAI((v) => !v)}
            >
              <Bot size={14} />
              {showAI ? "AIを閉じる" : "AIを開く"}
            </Button>
          </div>
        }
      />

      <div className="flex flex-1 overflow-hidden">
        {/* Main canvas area */}
        <div className="flex-1 overflow-auto p-4 animate-page">
          {/* Product name */}
          <div className="mb-4 flex gap-3 items-center">
            <label className="text-xs font-semibold text-slate-500 whitespace-nowrap">
              プロダクト名 / サービス名
            </label>
            <input
              value={data.productName}
              onChange={(e) => update({ productName: e.target.value })}
              placeholder="例：地域の観光体験プラットフォーム"
              className="flex-1 px-3 py-1.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-white"
            />
          </div>

          {/* Segment tabs */}
          <div className="mb-3 flex items-center gap-2 flex-wrap">
            <span className="text-xs font-semibold text-slate-500">顧客セグメント：</span>
            {data.segments.map((s, i) => (
              <div key={s.id} className="flex items-center">
                <button
                  onClick={() => setActiveSegment(s.id)}
                  className={cn(
                    "flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors",
                    activeSegment === s.id
                      ? "bg-indigo-600 text-white"
                      : "bg-white border border-slate-200 text-slate-600 hover:border-indigo-300"
                  )}
                >
                  <span className="opacity-60">①②③④⑤"[i]"</span>
                  {activeSegment === s.id ? (
                    <input
                      value={s.name}
                      onChange={(e) => renameSegment(s.id, e.target.value)}
                      onClick={(e) => e.stopPropagation()}
                      className="bg-transparent text-white placeholder:text-indigo-200 focus:outline-none w-28"
                    />
                  ) : (
                    <span>{s.name}</span>
                  )}
                </button>
                {data.segments.length > 1 && (
                  <button
                    onClick={() => removeSegment(s.id)}
                    className="ml-0.5 p-1 text-slate-300 hover:text-red-500 transition-colors"
                  >
                    <Trash2 size={10} />
                  </button>
                )}
              </div>
            ))}
            <Button variant="ghost" size="sm" onClick={addSegment}>
              <Plus size={12} />
              追加
            </Button>
          </div>

          {/* Canvas grid */}
          <div className="grid gap-2" style={{ gridTemplateColumns: "1fr 1fr 1fr 1fr 1fr" }}>
            {/* Row 1 */}
            {/* Problem - spans rows 1-2 */}
            <div className="row-span-2" style={{ gridRow: "1 / 3" }}>
              <CanvasCell
                title="課題"
                titleEn="Problem"
                description="顧客が抱える上位3つの課題"
                highlight="rose"
                className="h-full"
              >
                {seg ? (
                  <Textarea
                    value={data.problems[seg.id] ?? ""}
                    onChange={(e) => updatePerSegment("problems", seg.id, e.target.value)}
                    placeholder={`【${seg.name}】の課題を記述...\n例：\n・観光地の情報が散在している\n・予約が複雑で手間がかかる`}
                    className="h-full min-h-[120px] bg-transparent border-0 focus:ring-0 px-0"
                  />
                ) : (
                  <p className="text-xs text-slate-400">セグメントを選択してください</p>
                )}
              </CanvasCell>
            </div>

            {/* Solution */}
            <CanvasCell
              title="ソリューション"
              titleEn="Solution"
              description="各課題への上位3つの解決策"
              highlight="sky"
            >
              <Textarea
                value={data.solution}
                onChange={(e) => update({ solution: e.target.value })}
                placeholder="課題を解決する具体的な方法..."
                className="bg-transparent border-0 focus:ring-0 px-0 min-h-[80px]"
              />
            </CanvasCell>

            {/* UVP - spans rows 1-2 */}
            <div className="row-span-2" style={{ gridRow: "1 / 3" }}>
              <CanvasCell
                title="独自の価値提案"
                titleEn="Unique Value Proposition"
                description="なぜあなたのプロダクトが特別なのか"
                highlight="indigo"
                className="h-full"
              >
                <Textarea
                  value={data.uniqueValueProposition}
                  onChange={(e) => update({ uniqueValueProposition: e.target.value })}
                  placeholder="競合と差別化する核心的な価値...\n例：地元の案内人と直接つながる唯一のリアル体験予約"
                  className="bg-transparent border-0 focus:ring-0 px-0 min-h-[120px]"
                />
              </CanvasCell>
            </div>

            {/* Competitive Advantage */}
            <CanvasCell
              title="圧倒的な優位性"
              titleEn="Customer Relationship"
              description="簡単にコピーされない強み"
              highlight="violet"
            >
              <Textarea
                value={data.customerRelationship}
                onChange={(e) => update({ customerRelationship: e.target.value })}
                placeholder="参入障壁・独自資産..."
                className="bg-transparent border-0 focus:ring-0 px-0 min-h-[80px]"
              />
            </CanvasCell>

            {/* Customer Segments - spans rows 1-2 */}
            <div className="row-span-2" style={{ gridRow: "1 / 3" }}>
              <CanvasCell
                title="顧客セグメント詳細"
                titleEn="Customer Segments"
                description="誰のために価値を提供するか"
                highlight="emerald"
                className="h-full"
              >
                {seg ? (
                  <Textarea
                    value={data.customerSegmentDetails[seg.id] ?? ""}
                    onChange={(e) =>
                      updatePerSegment("customerSegmentDetails", seg.id, e.target.value)
                    }
                    placeholder={`【${seg.name}】の詳細...\n例：\n・30〜50代の国内旅行者\n・年2回以上旅行する旅行好き\n・SNSで写真を共有する習慣あり`}
                    className="h-full min-h-[120px] bg-transparent border-0 focus:ring-0 px-0"
                  />
                ) : (
                  <p className="text-xs text-slate-400">セグメントを選択してください</p>
                )}
              </CanvasCell>
            </div>

            {/* Row 2 - Key Resources */}
            <CanvasCell
              title="主要指標"
              titleEn="Key Resources"
              description="ビジネスの健全性を示すKPI"
              highlight="amber"
            >
              <Textarea
                value={data.keyResources}
                onChange={(e) => update({ keyResources: e.target.value })}
                placeholder="例：\n・月間アクティブユーザー数\n・予約完了率\n・リピート率"
                className="bg-transparent border-0 focus:ring-0 px-0 min-h-[80px]"
              />
            </CanvasCell>

            {/* Channels */}
            <CanvasCell
              title="プロモーション"
              titleEn="Channels"
              description="顧客に到達するチャネル"
              highlight="sky"
            >
              <Textarea
                value={data.channels}
                onChange={(e) => update({ channels: e.target.value })}
                placeholder="例：\n・Instagram / TikTok\n・観光協会との提携\n・口コミ紹介プログラム"
                className="bg-transparent border-0 focus:ring-0 px-0 min-h-[80px]"
              />
            </CanvasCell>

            {/* Row 3 - Cost Structure */}
            <div style={{ gridColumn: "1 / 3" }}>
              <CanvasCell
                title="コスト構造"
                titleEn="Cost Structure"
                description="主要なコスト項目"
                highlight="rose"
              >
                <Textarea
                  value={data.costStructure}
                  onChange={(e) => update({ costStructure: e.target.value })}
                  placeholder="例：\n・開発・インフラ費用\n・マーケティング費用\n・カスタマーサポート費用"
                  className="bg-transparent border-0 focus:ring-0 px-0 min-h-[70px]"
                />
              </CanvasCell>
            </div>

            {/* Cash Flow */}
            <div style={{ gridColumn: "3 / 6" }}>
              <CanvasCell
                title="マネタイズ"
                titleEn="Cash Flow / Revenue"
                description="収益を得る方法"
                highlight="emerald"
              >
                <Textarea
                  value={data.cashFlow}
                  onChange={(e) => update({ cashFlow: e.target.value })}
                  placeholder="例：\n・体験予約手数料（15%）\n・プレミアム掲載プラン（月額）\n・法人向けFAMトリップ手配"
                  className="bg-transparent border-0 focus:ring-0 px-0 min-h-[70px]"
                />
              </CanvasCell>
            </div>
          </div>
        </div>

        {/* AI panel */}
        {showAI && (
          <AIChatPanel
            projectId={projectId}
            phase="lean-canvas"
            context={JSON.stringify(data)}
            onApply={(field, value) => update({ [field]: value } as Partial<LeanCanvasData>)}
          />
        )}
      </div>
    </div>
  );
}
