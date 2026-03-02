"use client";

import { useParams } from "next/navigation";
import { useState, useEffect, useRef } from "react";
import { Material } from "@/types";
import { getMaterials, addMaterial, deleteMaterial } from "@/lib/store";
import { TopBar } from "@/components/layout/TopBar";
import { Card, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import {
  Paperclip,
  Upload,
  Trash2,
  FileText,
  FileImage,
  FileSpreadsheet,
  ExternalLink,
} from "lucide-react";

function getFileIcon(type: string) {
  if (type.includes("image")) return FileImage;
  if (type.includes("sheet") || type.includes("excel") || type.includes("csv"))
    return FileSpreadsheet;
  return FileText;
}

export default function MaterialsPage() {
  const params = useParams();
  const projectId = params.id as string;
  const [materials, setMaterials] = useState<Material[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const reload = () => setMaterials(getMaterials(projectId));

  useEffect(() => {
    reload();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projectId]);

  const handleFiles = (files: FileList | null) => {
    if (!files) return;
    Array.from(files).forEach((file) => {
      // In MVP: store as data URL (for images) or just name
      const reader = new FileReader();
      reader.onload = (e) => {
        addMaterial(projectId, file.name, file.type, (e.target?.result as string) ?? "");
        reload();
      };
      reader.readAsDataURL(file);
    });
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    handleFiles(e.dataTransfer.files);
  };

  const remove = (id: string) => {
    deleteMaterial(projectId, id);
    reload();
  };

  return (
    <div className="flex flex-col h-full">
      <TopBar
        title="関連資料"
        subtitle="市場調査・インタビュー議事録・競合分析などをアップロード"
      />

      <div className="flex-1 overflow-auto p-6 animate-page">
        <div className="max-w-3xl mx-auto space-y-6">
          {/* Upload area */}
          <div
            className={`border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-colors ${
              isDragging
                ? "border-indigo-400 bg-indigo-50"
                : "border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/30"
            }`}
            onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
          >
            <input
              ref={fileInputRef}
              type="file"
              multiple
              className="hidden"
              accept=".pdf,.doc,.docx,.xls,.xlsx,.csv,.png,.jpg,.jpeg,.ppt,.pptx,.txt,.md"
              onChange={(e) => handleFiles(e.target.files)}
            />
            <div className="w-12 h-12 bg-indigo-100 rounded-xl flex items-center justify-center mx-auto mb-3">
              <Upload size={22} className="text-indigo-500" />
            </div>
            <p className="text-slate-600 font-medium">ファイルをドラッグ＆ドロップ</p>
            <p className="text-sm text-slate-400 mt-1">
              または クリックしてファイルを選択
            </p>
            <p className="text-xs text-slate-300 mt-2">
              PDF・Word・Excel・CSV・画像・PowerPoint など対応
            </p>
          </div>

          {/* Info card */}
          <Card className="bg-amber-50 border-amber-100">
            <CardContent>
              <div className="flex gap-3">
                <Paperclip size={16} className="text-amber-600 mt-0.5 shrink-0" />
                <div>
                  <p className="text-sm font-medium text-amber-800">AIが資料を参照します</p>
                  <p className="text-xs text-amber-600 mt-0.5">
                    アップロードした資料はAIアシスタントがコンテキストとして活用し、
                    リーンキャンバス・ペルソナ・カスタマージャーニーの記入を支援します。
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* File list */}
          {materials.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-slate-700 mb-3">
                アップロード済み資料 ({materials.length})
              </h3>
              <div className="space-y-2">
                {materials.map((m) => {
                  const Icon = getFileIcon(m.fileType);
                  const isImage = m.fileType.startsWith("image/");
                  return (
                    <div
                      key={m.id}
                      className="flex items-center gap-3 bg-white border border-slate-200 rounded-xl px-4 py-3 group hover:border-slate-300 transition-colors"
                    >
                      {isImage ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={m.fileUrl}
                          alt={m.name}
                          className="w-10 h-10 object-cover rounded-lg border border-slate-100"
                        />
                      ) : (
                        <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center shrink-0">
                          <Icon size={18} className="text-slate-500" />
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-slate-700 font-medium truncate">{m.name}</p>
                        <p className="text-xs text-slate-400">
                          {new Date(m.createdAt).toLocaleDateString("ja-JP")} 追加
                        </p>
                      </div>
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        {isImage && (
                          <a
                            href={m.fileUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100"
                          >
                            <ExternalLink size={14} />
                          </a>
                        )}
                        <button
                          onClick={() => remove(m.id)}
                          className="p-1.5 text-slate-400 hover:text-red-500 rounded-lg hover:bg-red-50 transition-colors"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {materials.length === 0 && (
            <div className="text-center py-8 text-slate-400 text-sm">
              まだ資料がありません。上のエリアにファイルをアップロードしてください。
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
