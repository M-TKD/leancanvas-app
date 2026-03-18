"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Project } from "@/types";
import { getProjects, createProject, deleteProject } from "@/lib/store";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { ProgressBar } from "@/components/ui/ProgressBar";
import {
  Plus,
  LayoutGrid,
  Users,
  Map,
  Trash2,
  Bot,
  ChevronRight,
  Sparkles,
} from "lucide-react";

export default function DashboardPage() {
  const router = useRouter();
  const [projects, setProjects] = useState<Project[]>([]);
  const [showNew, setShowNew] = useState(false);
  const [newName, setNewName] = useState("");
  const [newDesc, setNewDesc] = useState("");

  const reload = () => setProjects(getProjects());

  useEffect(() => {
    reload();
  }, []);

  const handleCreate = () => {
    if (!newName.trim()) return;
    const p = createProject(newName.trim(), newDesc.trim() || undefined);
    setShowNew(false);
    setNewName("");
    setNewDesc("");
    reload();
    router.push(`/projects/${p.id}/lean-canvas`);
  };

  const handleDelete = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (confirm("このプロジェクトを削除しますか？")) {
      deleteProject(id);
      reload();
    }
  };

  const totalProgress = (p: Project) =>
    Math.round((p.progress.leanCanvas + p.progress.persona + p.progress.journey) / 3);

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Top bar */}
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
          <Sparkles size={16} className="text-white" />
        </div>
        <div>
          <h1 className="text-base font-bold text-slate-800">ConceptFlow</h1>
          <p className="text-xs text-slate-400">AIと一緒にビジネスコンセプトを設計</p>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-6 py-8">
        {/* Hero */}
        <div className="mb-8 flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold text-slate-800">プロジェクト一覧</h2>
            <p className="text-sm text-slate-500 mt-1">
              リーンキャンバス → ペルソナ → カスタマージャーニーをAIと一緒に構築
            </p>
          </div>
          <Button onClick={() => setShowNew(true)}>
            <Plus size={15} />
            新しいプロジェクト
          </Button>
        </div>

        {/* New project form */}
        {showNew && (
          <Card className="mb-6 border-indigo-200 bg-indigo-50/30 animate-page">
            <div className="p-5 space-y-3">
              <h3 className="text-sm font-semibold text-slate-700">新しいプロジェクトを作成</h3>
              <input
                autoFocus
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleCreate()}
                placeholder="プロジェクト名（例：スマートシティ向けMaaSサービス）"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-white"
              />
              <textarea
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                placeholder="概要・メモ（任意）"
                rows={2}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-white resize-none"
              />
              <div className="flex gap-2 justify-end">
                <Button variant="secondary" size="sm" onClick={() => setShowNew(false)}>
                  キャンセル
                </Button>
                <Button size="sm" onClick={handleCreate} disabled={!newName.trim()}>
                  作成して開始
                </Button>
              </div>
            </div>
          </Card>
        )}

        {/* Empty state */}
        {projects.length === 0 && !showNew && (
          <div className="text-center py-20">
            <div className="w-16 h-16 bg-indigo-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Bot size={28} className="text-indigo-500" />
            </div>
            <p className="text-slate-600 font-medium mb-1">プロジェクトがありません</p>
            <p className="text-sm text-slate-400 mb-6">
              新しいプロジェクトを作成して、AIとビジネスコンセプトの設計を始めましょう
            </p>
            <Button onClick={() => setShowNew(true)}>
              <Plus size={15} />
              最初のプロジェクトを作る
            </Button>
          </div>
        )}

        {/* Project grid */}
        {projects.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {projects.map((p) => (
              <Card
                key={p.id}
                hover
                onClick={() => router.push(`/projects/${p.id}/lean-canvas`)}
                className="group animate-page"
              >
                <div className="p-5">
                  {/* Title row */}
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-slate-800 truncate group-hover:text-indigo-700 transition-colors">
                        {p.name}
                      </h3>
                      {p.description && (
                        <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">{p.description}</p>
                      )}
                    </div>
                    <button
                      onClick={(e) => handleDelete(e, p.id)}
                      className="ml-2 p-1 text-slate-300 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100 shrink-0"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>

                  {/* Overall progress */}
                  <div className="mb-4">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs text-slate-500">全体進捗</span>
                      <span className="text-xs font-semibold text-slate-700 tabular-nums">
                        {totalProgress(p)}%
                      </span>
                    </div>
                    <ProgressBar value={totalProgress(p)} />
                  </div>

                  {/* Phase progress */}
                  <div className="space-y-2">
                    {[
                      { icon: LayoutGrid, label: "リーンキャンバス", val: p.progress.leanCanvas, color: "indigo" as const },
                      { icon: Users, label: "ペルソナ設計", val: p.progress.persona, color: "indigo" as const },
                      { icon: Map, label: "カスタマージャーニー", val: p.progress.journey, color: "indigo" as const },
                    ].map(({ icon: Icon, label, val, color }) => (
                      <div key={label} className="flex items-center gap-2">
                        <Icon size={12} className="text-slate-400 shrink-0" />
                        <span className="text-xs text-slate-500 w-28 shrink-0 truncate">{label}</span>
                        <ProgressBar value={val} className="flex-1" color={color} />
                        <span className="text-xs tabular-nums text-slate-400 w-7 text-right shrink-0">
                          {val}%
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Footer */}
                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-xs text-slate-400">
                      {new Date(p.updatedAt).toLocaleDateString("ja-JP")} 更新
                    </span>
                    <ChevronRight size={14} className="text-slate-300 group-hover:text-indigo-500 transition-colors" />
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
