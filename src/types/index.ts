// ============================================================
// Project
// ============================================================
export interface Project {
  id: string;
  name: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
  progress: {
    leanCanvas: number; // 0-100
    persona: number;
    journey: number;
  };
}

// ============================================================
// Lean Canvas
// ============================================================
export interface CustomerSegment {
  id: string;
  name: string; // e.g. "①テキスタイルウィーク来場者"
}

export interface LeanCanvasData {
  productName: string;
  segments: CustomerSegment[];
  // Per-segment fields (keyed by segment id)
  problems: Record<string, string>;
  customerSegmentDetails: Record<string, string>;
  // Shared fields
  solution: string;
  uniqueValueProposition: string;
  customerRelationship: string; // 圧倒的な優位性
  keyResources: string; // 主要指標/KPIs
  channels: string; // プロモーション
  costStructure: string;
  cashFlow: string; // マネタイズ
}

// ============================================================
// Persona
// ============================================================
export interface PersonaData {
  id: string;
  segmentId: string;
  panelNumber: number;
  photoUrl?: string;
  episode: string; // エピソード
  jobRole: string; // 現在の仕事の役割
  futureDreams: string; // 将来の夢
  interests: string; // 興味関心
  // 個人情報
  age: string;
  gender: string;
  company: string; // 所属
  location: string; // 居住地
  informationSources: string; // 情報源
  wants: string; // 欲しいと思われるもの
}

// ============================================================
// Customer Journey
// ============================================================
export type JourneyStageKey =
  | "awareness"      // 認知・興味関心
  | "consideration"  // 情報収集・比較検討
  | "visit"          // 来店/接触
  | "experience"     // 体験
  | "purchase";      // 購入/契約

export const JOURNEY_STAGE_LABELS: Record<JourneyStageKey, string> = {
  awareness: "認知・興味関心",
  consideration: "情報収集・比較検討",
  visit: "来店・接触",
  experience: "体験",
  purchase: "購入・契約",
};

export const JOURNEY_STAGE_ORDER: JourneyStageKey[] = [
  "awareness",
  "consideration",
  "visit",
  "experience",
  "purchase",
];

export interface JourneyStage {
  stageKey: JourneyStageKey;
  scene: string;           // 場面
  touchpoints: string;     // タッチポイント
  actions: string;         // 行動
  thoughts: string;        // 思考
  message: string;         // 伝えるべきメッセージ
  challenges: string;      // 課題
}

export interface CustomerJourneyData {
  personaId: string;
  stages: Record<JourneyStageKey, JourneyStage>;
}

// ============================================================
// AI Chat
// ============================================================
export type ChatRole = "user" | "assistant";

export interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
  timestamp: string;
}

export type AIMode = "guide" | "freeform" | "voice";
export type Phase = "lean-canvas" | "persona" | "journey";

// ============================================================
// Materials
// ============================================================
export interface Material {
  id: string;
  projectId: string;
  name: string;
  fileType: string;
  fileUrl: string;
  createdAt: string;
}
