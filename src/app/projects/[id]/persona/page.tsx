"use client";

import { useParams } from "next/navigation";
import { useState, useEffect } from "react";
import { PersonaData } from "@/types";
import { getPersonas, savePersona, deletePersona, getLeanCanvas } from "@/lib/store";
import { TopBar } from "@/components/layout/TopBar";
import { AIChatPanel } from "@/components/ai/AIChatPanel";
import { Card, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/Textarea";
import { Plus, Trash2, User, Bot, Camera } from "lucide-react";
import { cn } from "@/lib/utils";

function uid() {
  return Math.random().toString(36).slice(2, 8);
}

const emptyPersona = (segmentId: string, panelNumber: number): PersonaData => ({
  id: uid(),
  segmentId,
  panelNumber,
  episode: "",
  jobRole: "",
  futureDreams: "",
  interests: "",
  age: "",
  gender: "",
  company: "",
  location: "",
  informationSources: "",
  wants: "",
});

export default function PersonaPage() {
  const params = useParams();
  const projectId = params.id as string;

  const [personas, setPersonas] = useState<PersonaData[]>([]);
  const [activeId, setActiveId] = useState<string>("");
  const [segments, setSegments] = useState<{ id: string; name: string }[]>([]);
  const [activeSegId, setActiveSegId] = useState<string>("");
  const [showAI, setShowAI] = useState(true);

  const reload = () => {
    const ps = getPersonas(projectId);
    setPersonas(ps);
    return ps;
  };

  useEffect(() => {
    const canvas = getLeanCanvas(projectId);
    setSegments(canvas.segments);
    setActiveSegId(canvas.segments[0]?.id ?? "");
    const ps = reload();
    if (ps.length > 0) setActiveId(ps[0].id);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projectId]);

  const segPersonas = personas.filter((p) =>
    activeSegId ? p.segmentId === activeSegId : true
  );

  const addPersona = () => {
    const segId = activeSegId || "default";
    const count = personas.filter((p) => p.segmentId === segId).length;
    const p = emptyPersona(segId, count + 1);
    const saved = savePersona(projectId, p);
    reload();
    setActiveId(saved.id);
  };

  const updateField = (id: string, field: keyof PersonaData, value: string) => {
    const p = personas.find((x) => x.id === id);
    if (!p) return;
    savePersona(projectId, { ...p, [field]: value });
    reload();
  };

  const remove = (id: string) => {
    if (!confirm("このペルソナを削除しますか？")) return;
    deletePersona(projectId, id);
    const ps = reload();
    setActiveId(ps[0]?.id ?? "");
  };

  const active = personas.find((p) => p.id === activeId);

  return (
    <div className="flex flex-col h-full">
      <TopBar
        title="ペルソナ設計"
        subtitle="ターゲット顧客の人物像を具体化"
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
        {/* Sidebar: persona list */}
        <div className="w-52 shrink-0 bg-white border-r border-slate-200 flex flex-col">
          {/* Segment selector */}
          {segments.length > 0 && (
            <div className="p-3 border-b border-slate-100">
              <label className="text-xs text-slate-500 mb-1 block">セグメント</label>
              <select
                value={activeSegId}
                onChange={(e) => setActiveSegId(e.target.value)}
                className="w-full text-xs border border-slate-200 rounded-lg px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-400"
              >
                <option value="">すべて</option>
                {segments.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Persona tabs */}
          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            {segPersonas.map((p) => (
              <button
                key={p.id}
                onClick={() => setActiveId(p.id)}
                className={cn(
                  "w-full flex items-center gap-2 px-3 py-2 rounded-lg text-left text-xs transition-colors group",
                  activeId === p.id
                    ? "bg-violet-100 text-violet-700 font-medium"
                    : "text-slate-600 hover:bg-slate-50"
                )}
              >
                <div className="w-7 h-7 rounded-full bg-slate-200 flex items-center justify-center shrink-0">
                  <User size={13} className="text-slate-500" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="truncate">
                    {p.episode ? p.episode.slice(0, 16) + "..." : `ペルソナ ${p.panelNumber}`}
                  </div>
                  {p.age && (
                    <div className="text-slate-400 truncate">{p.age} / {p.gender}</div>
                  )}
                </div>
                <button
                  onClick={(e) => { e.stopPropagation(); remove(p.id); }}
                  className="opacity-0 group-hover:opacity-100 p-0.5 text-slate-300 hover:text-red-500 transition-colors"
                >
                  <Trash2 size={11} />
                </button>
              </button>
            ))}
          </div>

          <div className="p-2 border-t border-slate-100">
            <Button variant="secondary" size="sm" className="w-full" onClick={addPersona}>
              <Plus size={12} />
              ペルソナを追加
            </Button>
          </div>
        </div>

        {/* Main: persona form */}
        <div className="flex-1 overflow-auto p-5 animate-page">
          {!active ? (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <div className="w-14 h-14 bg-violet-100 rounded-2xl flex items-center justify-center mb-3">
                <Users size={24} className="text-violet-500" />
              </div>
              <p className="text-slate-600 font-medium">ペルソナを作成しましょう</p>
              <p className="text-sm text-slate-400 mt-1 mb-4">
                リーンキャンバスで定義した顧客セグメントごとにペルソナを設計します
              </p>
              <Button onClick={addPersona}>
                <Plus size={14} />
                最初のペルソナを作成
              </Button>
            </div>
          ) : (
            <PersonaForm
              persona={active}
              onUpdate={(field, value) => updateField(active.id, field, value)}
            />
          )}
        </div>

        {/* AI panel */}
        {showAI && (
          <AIChatPanel
            projectId={projectId}
            phase="persona"
            context={active ? JSON.stringify(active) : undefined}
          />
        )}
      </div>
    </div>
  );
}

// Workaround for the missing Users import in the empty state
function Users({ size, className }: { size: number; className?: string }) {
  return (
    <svg width={size} height={size} className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}

interface PersonaFormProps {
  persona: PersonaData;
  onUpdate: (field: keyof PersonaData, value: string) => void;
}

function PersonaForm({ persona, onUpdate }: PersonaFormProps) {
  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <div className="grid grid-cols-3 gap-5">
        {/* Left column: photo + personal info */}
        <div className="space-y-4">
          {/* Photo */}
          <Card>
            <CardContent>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">
                プロフィール写真
              </p>
              <div className="aspect-square bg-slate-100 rounded-xl flex flex-col items-center justify-center gap-2 border-2 border-dashed border-slate-200 cursor-pointer hover:border-violet-300 hover:bg-violet-50 transition-colors">
                {persona.photoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={persona.photoUrl}
                    alt="persona"
                    className="w-full h-full object-cover rounded-xl"
                  />
                ) : (
                  <>
                    <Camera size={24} className="text-slate-400" />
                    <span className="text-xs text-slate-400">写真を追加</span>
                  </>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Personal info */}
          <Card>
            <CardContent className="space-y-3">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                個人情報
              </p>
              {[
                { field: "age" as const, label: "年齢", placeholder: "例：35歳" },
                { field: "gender" as const, label: "性別", placeholder: "例：女性" },
                { field: "company" as const, label: "所属", placeholder: "例：中堅メーカー 営業部" },
                { field: "location" as const, label: "居住地", placeholder: "例：東京都世田谷区" },
              ].map(({ field, label, placeholder }) => (
                <div key={field}>
                  <label className="text-xs text-slate-500 block mb-0.5">{label}</label>
                  <input
                    value={(persona[field] as string) ?? ""}
                    onChange={(e) => onUpdate(field, e.target.value)}
                    placeholder={placeholder}
                    className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-violet-400 bg-slate-50"
                  />
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Middle + Right columns: main content */}
        <div className="col-span-2 space-y-4">
          {/* Episode */}
          <Card>
            <CardContent>
              <Textarea
                label="エピソード（背景ストーリー）"
                value={persona.episode}
                onChange={(e) => onUpdate("episode", e.target.value)}
                placeholder="このペルソナの一日・生活背景・典型的なシナリオを記述...\n例：山田さんは都内のIT企業で働く35歳の女性。育児と仕事を両立しながら、年に2〜3回の旅行を楽しみにしている。計画を立てるのが好きで、旅行の3ヶ月前から念入りに調べ始める..."
                className="min-h-[120px]"
              />
            </CardContent>
          </Card>

          <div className="grid grid-cols-2 gap-4">
            <Card>
              <CardContent>
                <Textarea
                  label="現在の仕事の役割"
                  value={persona.jobRole}
                  onChange={(e) => onUpdate("jobRole", e.target.value)}
                  placeholder="職種・役職・日々の業務内容..."
                  className="min-h-[90px]"
                />
              </CardContent>
            </Card>
            <Card>
              <CardContent>
                <Textarea
                  label="将来の夢・目標"
                  value={persona.futureDreams}
                  onChange={(e) => onUpdate("futureDreams", e.target.value)}
                  placeholder="5〜10年後に達成したいこと、なりたい姿..."
                  className="min-h-[90px]"
                />
              </CardContent>
            </Card>
            <Card>
              <CardContent>
                <Textarea
                  label="興味・関心"
                  value={persona.interests}
                  onChange={(e) => onUpdate("interests", e.target.value)}
                  placeholder="趣味・好きなもの・日常の関心事...\n例：料理、旅行、SNS、健康、地域文化"
                  className="min-h-[90px]"
                />
              </CardContent>
            </Card>
            <Card>
              <CardContent>
                <Textarea
                  label="情報源"
                  value={persona.informationSources}
                  onChange={(e) => onUpdate("informationSources", e.target.value)}
                  placeholder="どこから情報を得るか...\n例：Instagram、食べログ、友人の口コミ、旅行雑誌"
                  className="min-h-[90px]"
                />
              </CardContent>
            </Card>
          </div>

          {/* Wants */}
          <Card className="border-violet-200 bg-violet-50/30">
            <CardContent>
              <Textarea
                label="欲しいと思われるもの（インサイト）"
                value={persona.wants}
                onChange={(e) => onUpdate("wants", e.target.value)}
                placeholder="このペルソナが本当に求めているもの（顕在・潜在ニーズ）...\n例：\n・信頼できる地元の人に案内してもらいたい\n・事前に体験の質が分かって安心したい\n・家族に自慢できる特別な思い出を作りたい"
                className="min-h-[100px]"
              />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
