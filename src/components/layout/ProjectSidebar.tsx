"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutGrid,
  Users,
  Map,
  Paperclip,
  Download,
  ChevronLeft,
} from "lucide-react";

interface Props {
  projectId: string;
  projectName: string;
  progress: { leanCanvas: number; persona: number; journey: number };
}

const navItems = [
  {
    key: "lean-canvas",
    label: "リーンキャンバス",
    icon: LayoutGrid,
    step: 1,
    progressKey: "leanCanvas" as const,
    color: "text-indigo-600",
    bg: "bg-indigo-50",
  },
  {
    key: "persona",
    label: "ペルソナ設計",
    icon: Users,
    step: 2,
    progressKey: "persona" as const,
    color: "text-violet-600",
    bg: "bg-violet-50",
  },
  {
    key: "journey",
    label: "カスタマージャーニー",
    icon: Map,
    step: 3,
    progressKey: "journey" as const,
    color: "text-sky-600",
    bg: "bg-sky-50",
  },
  {
    key: "materials",
    label: "関連資料",
    icon: Paperclip,
    step: null,
    progressKey: null,
    color: "text-amber-600",
    bg: "bg-amber-50",
  },
  {
    key: "export",
    label: "エクスポート",
    icon: Download,
    step: null,
    progressKey: null,
    color: "text-emerald-600",
    bg: "bg-emerald-50",
  },
];

export function ProjectSidebar({ projectId, projectName, progress }: Props) {
  const pathname = usePathname();

  return (
    <aside className="w-60 shrink-0 bg-white border-r border-slate-200 flex flex-col h-full">
      {/* Header */}
      <div className="px-4 py-4 border-b border-slate-100">
        <Link
          href="/dashboard"
          className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-700 mb-3 transition-colors"
        >
          <ChevronLeft size={13} />
          ダッシュボード
        </Link>
        <h2 className="text-sm font-semibold text-slate-800 line-clamp-2 leading-snug">
          {projectName}
        </h2>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-3 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const href = `/projects/${projectId}/${item.key}`;
          const isActive = pathname.startsWith(href);
          const Icon = item.icon;
          const pct = item.progressKey ? progress[item.progressKey] : null;

          return (
            <Link
              key={item.key}
              href={href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-150 group",
                isActive
                  ? `${item.bg} ${item.color} font-medium`
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              )}
            >
              <div
                className={cn(
                  "w-7 h-7 rounded-md flex items-center justify-center shrink-0 transition-colors",
                  isActive ? `${item.bg} ${item.color}` : "bg-slate-100 text-slate-500 group-hover:bg-slate-200"
                )}
              >
                {item.step ? (
                  <span className="text-xs font-bold">{item.step}</span>
                ) : (
                  <Icon size={14} />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="truncate">{item.label}</div>
                {pct !== null && (
                  <div className="mt-1 h-1 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={cn(
                        "h-full rounded-full transition-all duration-500",
                        isActive ? item.color.replace("text-", "bg-") : "bg-slate-300"
                      )}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                )}
              </div>
              {pct !== null && (
                <span className="text-xs tabular-nums text-slate-400 shrink-0">{pct}%</span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="px-4 py-3 border-t border-slate-100">
        <p className="text-xs text-slate-400">ConceptFlow</p>
      </div>
    </aside>
  );
}
