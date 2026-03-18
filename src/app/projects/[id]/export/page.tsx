"use client";

import { useParams } from "next/navigation";
import { useState } from "react";
import { TopBar } from "@/components/layout/TopBar";
import { Card, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import {
  Download,
  FileText,
  LayoutGrid,
  Users,
  Map,
  CheckCircle2,
  Loader2,
} from "lucide-react";

function Presentation({ size, className }: { size: number; className?: string }) {
  return (
    <svg width={size} height={size} className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M2 3h20" />
      <path d="M21 3v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V3" />
      <path d="m7 21 5-5 5 5" />
    </svg>
  );
}

type ExportFormat = "pdf" | "pptx";
type ExportSection = "lean-canvas" | "persona" | "journey" | "all";

interface ExportOption {
  id: ExportSection;
  label: string;
  description: string;
  icon: typeof LayoutGrid;
}

const EXPORT_OPTIONS: ExportOption[] = [
  {
    id: "all",
    label: "すべて（推奨）",
    description: "リーンキャンバス＋ペルソナ＋カスタマージャーニーを一冊にまとめる",
    icon: Download,
  },
  {
    id: "lean-canvas",
    label: "リーンキャンバスのみ",
    description: "ビジネスモデルの全体像",
    icon: LayoutGrid,
  },
  {
    id: "persona",
    label: "ペルソナのみ",
    description: "ターゲット顧客の人物像",
    icon: Users,
  },
  {
    id: "journey",
    label: "カスタマージャーニーのみ",
    description: "顧客体験の全プロセス",
    icon: Map,
  },
];

export default function ExportPage() {
  const params = useParams();
  const projectId = params.id as string;
  const [selectedSection, setSelectedSection] = useState<ExportSection>("all");
  const [exporting, setExporting] = useState<ExportFormat | null>(null);
  const [done, setDone] = useState<ExportFormat | null>(null);

  const handleExport = async (format: ExportFormat) => {
    setExporting(format);
    setDone(null);

    try {
      const res = await fetch(`/api/export/${format}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ projectId, section: selectedSection }),
      });

      if (!res.ok) throw new Error("Export failed");

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `concept-flow-${projectId}.${format}`;
      a.click();
      URL.revokeObjectURL(url);
      setDone(format);
      setTimeout(() => setDone(null), 3000);
    } catch {
      alert("エクスポート中にエラーが発生しました。もう一度お試しください。");
    } finally {
      setExporting(null);
    }
  };

  return (
    <div className="flex flex-col h-full">
      <TopBar
        title="エクスポート"
        subtitle="プロジェクトをPDF・スライドに書き出し"
      />

      <div className="flex-1 overflow-auto p-6 animate-page">
        <div className="max-w-2xl mx-auto space-y-6">
          {/* Section selector */}
          <div>
            <h3 className="text-sm font-semibold text-slate-700 mb-3">出力するコンテンツ</h3>
            <div className="grid grid-cols-2 gap-3">
              {EXPORT_OPTIONS.map((opt) => {
                const Icon = opt.icon;
                const isSelected = selectedSection === opt.id;
                return (
                  <button
                    key={opt.id}
                    onClick={() => setSelectedSection(opt.id)}
                    className={`flex items-start gap-3 p-4 rounded-xl border-2 text-left transition-all ${
                      isSelected
                        ? "border-indigo-500 bg-indigo-50"
                        : "border-slate-200 hover:border-indigo-300 bg-white"
                    }`}
                  >
                    <Icon
                      size={18}
                      className={isSelected ? "text-indigo-600 mt-0.5 shrink-0" : "text-slate-400 mt-0.5 shrink-0"}
                    />
                    <div>
                      <p className={`text-sm font-medium ${isSelected ? "text-indigo-700" : "text-slate-700"}`}>
                        {opt.label}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">{opt.description}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Export buttons */}
          <div className="grid grid-cols-2 gap-4">
            {/* PDF */}
            <Card className="border-rose-100">
              <CardContent className="text-center space-y-3">
                <div className="w-12 h-12 bg-rose-50 rounded-xl flex items-center justify-center mx-auto">
                  <FileText size={22} className="text-rose-500" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-700">PDF形式</p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    印刷・共有に最適。レイアウトが崩れない
                  </p>
                </div>
                <Button
                  className="w-full"
                  variant={done === "pdf" ? "secondary" : "primary"}
                  onClick={() => handleExport("pdf")}
                  disabled={exporting !== null}
                >
                  {exporting === "pdf" ? (
                    <><Loader2 size={14} className="animate-spin" />生成中...</>
                  ) : done === "pdf" ? (
                    <><CheckCircle2 size={14} />ダウンロード完了</>
                  ) : (
                    <><Download size={14} />PDFをダウンロード</>
                  )}
                </Button>
              </CardContent>
            </Card>

            {/* PPTX */}
            <Card className="border-orange-100">
              <CardContent className="text-center space-y-3">
                <div className="w-12 h-12 bg-orange-50 rounded-xl flex items-center justify-center mx-auto">
                  <Presentation size={22} className="text-orange-500" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-700">PowerPoint形式</p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    プレゼン用。スライドとして編集可能
                  </p>
                </div>
                <Button
                  className="w-full bg-orange-500 hover:bg-orange-600"
                  variant={done === "pptx" ? "secondary" : "primary"}
                  onClick={() => handleExport("pptx")}
                  disabled={exporting !== null}
                >
                  {exporting === "pptx" ? (
                    <><Loader2 size={14} className="animate-spin" />生成中...</>
                  ) : done === "pptx" ? (
                    <><CheckCircle2 size={14} />ダウンロード完了</>
                  ) : (
                    <><Download size={14} />スライドをダウンロード</>
                  )}
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Preview note */}
          <Card className="bg-slate-50 border-slate-200">
            <CardContent>
              <p className="text-xs text-slate-500 leading-relaxed">
                <span className="font-semibold text-slate-600">エクスポートに含まれる内容：</span>
                表紙（プロジェクト名・日付）＋リーンキャンバス＋ペルソナシート×人数分＋カスタマージャーニーマップ×ペルソナ数分。
                PowerPoint形式は各スライドを自由に編集できます。
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

