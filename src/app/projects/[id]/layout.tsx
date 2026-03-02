"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ProjectSidebar } from "@/components/layout/ProjectSidebar";
import { getProject } from "@/lib/store";
import { Project } from "@/types";

export default function ProjectLayout({ children }: { children: React.ReactNode }) {
  const params = useParams();
  const id = params.id as string;
  const [project, setProject] = useState<Project | null>(null);

  useEffect(() => {
    const p = getProject(id);
    if (p) setProject(p);
    // Refresh on storage changes (cross-tab)
    const handler = () => setProject(getProject(id) ?? null);
    window.addEventListener("storage", handler);
    return () => window.removeEventListener("storage", handler);
  }, [id]);

  if (!project) {
    return (
      <div className="flex h-screen items-center justify-center text-slate-400 text-sm">
        読み込み中...
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      <ProjectSidebar
        projectId={id}
        projectName={project.name}
        progress={project.progress}
      />
      <main className="flex-1 flex flex-col overflow-hidden">
        {children}
      </main>
    </div>
  );
}
