"use client";

import { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface CanvasCellProps {
  title: string;
  titleEn?: string;
  description?: string;
  children: ReactNode;
  className?: string;
  highlight?: "indigo" | "violet" | "sky" | "emerald" | "amber" | "rose";
  rowSpan?: number;
}

const highlightMap = {
  indigo: { header: "bg-indigo-600 text-white", body: "bg-indigo-50/40" },
  violet: { header: "bg-violet-600 text-white", body: "bg-violet-50/40" },
  sky: { header: "bg-sky-600 text-white", body: "bg-sky-50/40" },
  emerald: { header: "bg-emerald-600 text-white", body: "bg-emerald-50/40" },
  amber: { header: "bg-amber-500 text-white", body: "bg-amber-50/40" },
  rose: { header: "bg-rose-600 text-white", body: "bg-rose-50/40" },
};

export function CanvasCell({
  title,
  titleEn,
  description,
  children,
  className,
  highlight = "indigo",
}: CanvasCellProps) {
  const colors = highlightMap[highlight];
  return (
    <div className={cn("flex flex-col border border-slate-200 rounded-lg overflow-hidden", className)}>
      <div className={cn("px-3 py-2", colors.header)}>
        <div className="flex items-baseline gap-2">
          <span className="text-xs font-bold tracking-wide">{title}</span>
          {titleEn && <span className="text-[10px] opacity-70">{titleEn}</span>}
        </div>
        {description && (
          <p className="text-[10px] opacity-80 mt-0.5 leading-snug">{description}</p>
        )}
      </div>
      <div className={cn("flex-1 p-3", colors.body)}>{children}</div>
    </div>
  );
}
