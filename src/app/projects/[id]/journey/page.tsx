"use client";

import { useParams } from "next/navigation";
import { useState, useEffect } from "react";
import {
  CustomerJourneyData,
  JourneyStageKey,
  JOURNEY_STAGE_ORDER,
  JOURNEY_STAGE_LABELS,
  PersonaData,
} from "@/types";
import { getJourney, saveJourney, getPersonas } from "@/lib/store";
import { TopBar } from "@/components/layout/TopBar";
import { AIChatPanel } from "@/components/ai/AIChatPanel";
import { Textarea } from "@/components/ui/Textarea";
import { Button } from "@/components/ui/Button";
import { Bot, User } from "lucide-react";
import { cn } from "@/lib/utils";

const STAGE_COLORS: Record<JourneyStageKey, { bg: string; header: string; dot: string }> = {
  awareness: { bg: "bg-sky-50", header: "bg-sky-600 text-white", dot: "bg-sky-400" },
  consideration: { bg: "bg-indigo-50", header: "bg-indigo-600 text-white", dot: "bg-indigo-400" },
  visit: { bg: "bg-violet-50", header: "bg-violet-600 text-white", dot: "bg-violet-400" },
  experience: { bg: "bg-amber-50", header: "bg-amber-600 text-white", dot: "bg-amber-400" },
  purchase: { bg: "bg-emerald-50", header: "bg-emerald-600 text-white", dot: "bg-emerald-400" },
};

const STAGE_ROW_LABELS = [
  { key: "scene" as const, label: "場面" },
  { key: "touchpoints" as const, label: "タッチポイント" },
  { key: "actions" as const, label: "行動" },
  { key: "thoughts" as const, label: "思考" },
  { key: "message" as const, label: "伝えるべきメッセージ" },
  { key: "challenges" as const, label: "課題" },
];

export default function JourneyPage() {
  const params = useParams();
  const projectId = params.id as string;

  const [personas, setPersonas] = useState<PersonaData[]>([]);
  const [activePersonaId, setActivePersonaId] = useState<string>("");
  const [journeyData, setJourneyData] = useState<CustomerJourneyData | null>(null);
  const [showAI, setShowAI] = useState(true);

  useEffect(() => {
    const ps = getPersonas(projectId);
    setPersonas(ps);
    if (ps.length > 0) {
      setActivePersonaId(ps[0].id);
      setJourneyData(getJourney(projectId, ps[0].id));
    }
  }, [projectId]);

  const switchPersona = (id: string) => {
    setActivePersonaId(id);
    setJourneyData(getJourney(projectId, id));
  };

  const updateStageField = (
    stageKey: JourneyStageKey,
    field: keyof typeof STAGE_ROW_LABELS[number],
    value: string
  ) => {
    if (!journeyData) return;
    const next: CustomerJourneyData = {
      ...journeyData,
      stages: {
        ...journeyData.stages,
        [stageKey]: {
          ...journeyData.stages[stageKey],
          [field]: value,
        },
      },
    };
    setJourneyData(next);
    saveJourney(projectId, next);
  };

  const activePersona = personas.find((p) => p.id === activePersonaId);

  return (
    <div className="flex flex-col h-full">
      <TopBar
        title="カスタマージャーニー"
        subtitle="顧客がサービスと出会い・体験する全プロセスを可視化"
        actions={
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={() => setShowAI((v) => !v)}>
              <Bot size={14} />
              {showAI ? "AIを閉じる" : "AIを開く"}
            </Button>
          </div>
        }
      />

      <div className="flex flex-1 overflow-hidden">
        {/* Main area */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Persona selector */}
          <div className="px-5 py-3 bg-white border-b border-slate-200 flex items-center gap-3 shrink-0">
            <span className="text-xs font-semibold text-slate-500">ペルソナ：</span>
            {personas.length === 0 ? (
              <p className="text-xs text-slate-400">
                先にペルソナを作成してください
              </p>
            ) : (
              <div className="flex gap-2 flex-wrap">
                {personas.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => switchPersona(p.id)}
                    className={cn(
                      "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors",
                      activePersonaId === p.id
                        ? "bg-indigo-600 text-white"
                        : "bg-white border border-slate-200 text-slate-600 hover:border-indigo-300"
                    )}
                  >
                    <User size={11} />
                    {p.episode ? p.episode.slice(0, 12) + "..." : `ペルソナ${p.panelNumber}`}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Journey map grid */}
          {!journeyData ? (
            <div className="flex-1 flex items-center justify-center text-slate-400 text-sm">
              ペルソナを選択してください
            </div>
          ) : (
            <div className="flex-1 overflow-auto animate-page">
              <div className="min-w-[900px]">
                {/* Stage headers */}
                <div className="grid sticky top-0 z-10 bg-white border-b border-slate-200" style={{ gridTemplateColumns: "120px repeat(5, 1fr)" }}>
                  <div className="p-3 text-xs font-semibold text-slate-500 border-r border-slate-100" />
                  {JOURNEY_STAGE_ORDER.map((key) => {
                    const colors = STAGE_COLORS[key];
                    return (
                      <div key={key} className={cn("p-3 text-center text-xs font-bold border-r border-slate-100 last:border-0", colors.header)}>
                        <div className="flex items-center justify-center gap-1.5">
                          <span className={cn("w-1.5 h-1.5 rounded-full bg-white/60")} />
                          {JOURNEY_STAGE_LABELS[key]}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Rows */}
                {STAGE_ROW_LABELS.map(({ key, label }, rowIndex) => (
                  <div
                    key={key}
                    className={cn(
                      "grid border-b border-slate-100",
                      rowIndex % 2 === 0 ? "bg-white" : "bg-slate-50/50"
                    )}
                    style={{ gridTemplateColumns: "120px repeat(5, 1fr)" }}
                  >
                    {/* Row label */}
                    <div className="p-3 flex items-start border-r border-slate-100">
                      <span className="text-xs font-semibold text-slate-600 sticky top-0">{label}</span>
                    </div>

                    {/* Stage cells */}
                    {JOURNEY_STAGE_ORDER.map((stageKey) => {
                      const colors = STAGE_COLORS[stageKey];
                      const stage = journeyData.stages[stageKey];
                      return (
                        <div
                          key={stageKey}
                          className={cn("p-2 border-r border-slate-100 last:border-0", colors.bg + "/30")}
                        >
                          <textarea
                            value={(stage[key] as string) ?? ""}
                            onChange={(e) => updateStageField(stageKey, key as keyof typeof STAGE_ROW_LABELS[number], e.target.value)}
                            placeholder={getPlaceholder(key, stageKey)}
                            rows={3}
                            className="w-full text-xs bg-transparent border-0 focus:outline-none focus:ring-0 resize-none placeholder:text-slate-300 text-slate-700 leading-relaxed"
                          />
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* AI panel */}
        {showAI && (
          <AIChatPanel
            projectId={projectId}
            phase="journey"
            context={journeyData ? JSON.stringify({ persona: activePersona, journey: journeyData }) : undefined}
          />
        )}
      </div>
    </div>
  );
}

function getPlaceholder(rowKey: string, stageKey: JourneyStageKey): string {
  const map: Partial<Record<string, Partial<Record<JourneyStageKey, string>>>> = {
    scene: {
      awareness: "SNSで写真を見て気になる",
      consideration: "口コミサイトで詳細を調べる",
      visit: "店頭・サイトを訪問",
      experience: "サービスを体験する",
      purchase: "予約・購入する",
    },
    touchpoints: {
      awareness: "Instagram、TikTok、口コミ",
      consideration: "公式サイト、食べログ、Google",
      visit: "Webサイト、実店舗",
      experience: "スタッフ接客、アプリ",
      purchase: "予約フォーム、決済ページ",
    },
  };
  return map[rowKey]?.[stageKey] ?? "";
}
