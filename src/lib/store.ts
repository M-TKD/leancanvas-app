/**
 * Simple in-memory store using localStorage for MVP.
 * Replace with Supabase in production.
 */
import {
  Project,
  LeanCanvasData,
  PersonaData,
  CustomerJourneyData,
  Material,
  JourneyStageKey,
  JOURNEY_STAGE_ORDER,
} from "@/types";

// ─── Helpers ────────────────────────────────────────────────

function uid(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

function now(): string {
  return new Date().toISOString();
}

function load<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function save<T>(key: string, value: T): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(key, JSON.stringify(value));
}

// ─── Projects ───────────────────────────────────────────────

export function getProjects(): Project[] {
  return load<Project[]>("projects", []);
}

export function getProject(id: string): Project | undefined {
  return getProjects().find((p) => p.id === id);
}

export function createProject(name: string, description?: string): Project {
  const projects = getProjects();
  const project: Project = {
    id: uid(),
    name,
    description,
    createdAt: now(),
    updatedAt: now(),
    progress: { leanCanvas: 0, persona: 0, journey: 0 },
  };
  save("projects", [project, ...projects]);
  return project;
}

export function updateProject(id: string, data: Partial<Project>): void {
  const projects = getProjects().map((p) =>
    p.id === id ? { ...p, ...data, updatedAt: now() } : p
  );
  save("projects", projects);
}

export function deleteProject(id: string): void {
  save("projects", getProjects().filter((p) => p.id !== id));
  localStorage.removeItem(`lean-canvas-${id}`);
  // Remove personas
  const personas = getPersonas(id);
  personas.forEach((p) => localStorage.removeItem(`journey-${id}-${p.id}`));
  localStorage.removeItem(`personas-${id}`);
  localStorage.removeItem(`materials-${id}`);
}

// ─── Lean Canvas ────────────────────────────────────────────

export function getLeanCanvas(projectId: string): LeanCanvasData {
  return load<LeanCanvasData>(`lean-canvas-${projectId}`, {
    productName: "",
    segments: [],
    problems: {},
    customerSegmentDetails: {},
    solution: "",
    uniqueValueProposition: "",
    customerRelationship: "",
    keyResources: "",
    channels: "",
    costStructure: "",
    cashFlow: "",
  });
}

export function saveLeanCanvas(projectId: string, data: LeanCanvasData): void {
  save(`lean-canvas-${projectId}`, data);
  updateProgress(projectId, "leanCanvas", calcLeanCanvasProgress(data));
}

function calcLeanCanvasProgress(d: LeanCanvasData): number {
  const fields = [
    d.productName,
    d.solution,
    d.uniqueValueProposition,
    d.customerRelationship,
    d.keyResources,
    d.channels,
    d.costStructure,
    d.cashFlow,
    d.segments.length > 0 ? "ok" : "",
  ];
  const filled = fields.filter(Boolean).length;
  return Math.round((filled / fields.length) * 100);
}

// ─── Personas ───────────────────────────────────────────────

export function getPersonas(projectId: string): PersonaData[] {
  return load<PersonaData[]>(`personas-${projectId}`, []);
}

export function savePersona(
  projectId: string,
  persona: Omit<PersonaData, "id"> & { id?: string }
): PersonaData {
  const personas = getPersonas(projectId);
  const existing = personas.findIndex((p) => p.id === persona.id);
  const full: PersonaData = { ...persona, id: persona.id ?? uid() };
  if (existing >= 0) {
    personas[existing] = full;
  } else {
    personas.push(full);
  }
  save(`personas-${projectId}`, personas);
  updateProgress(projectId, "persona", calcPersonaProgress(personas));
  return full;
}

export function deletePersona(projectId: string, personaId: string): void {
  const updated = getPersonas(projectId).filter((p) => p.id !== personaId);
  save(`personas-${projectId}`, updated);
  localStorage.removeItem(`journey-${projectId}-${personaId}`);
  updateProgress(projectId, "persona", calcPersonaProgress(updated));
}

function calcPersonaProgress(personas: PersonaData[]): number {
  if (personas.length === 0) return 0;
  const total = personas.reduce((acc, p) => {
    const fields = [p.episode, p.jobRole, p.interests, p.wants, p.age];
    return acc + fields.filter(Boolean).length / fields.length;
  }, 0);
  return Math.min(100, Math.round((total / personas.length) * 100));
}

// ─── Customer Journey ───────────────────────────────────────

export function getJourney(
  projectId: string,
  personaId: string
): CustomerJourneyData {
  const emptyStages = Object.fromEntries(
    JOURNEY_STAGE_ORDER.map((key) => [
      key,
      {
        stageKey: key,
        scene: "",
        touchpoints: "",
        actions: "",
        thoughts: "",
        message: "",
        challenges: "",
      },
    ])
  ) as CustomerJourneyData["stages"];

  return load<CustomerJourneyData>(`journey-${projectId}-${personaId}`, {
    personaId,
    stages: emptyStages,
  });
}

export function saveJourney(
  projectId: string,
  data: CustomerJourneyData
): void {
  save(`journey-${projectId}-${data.personaId}`, data);
  const personas = getPersonas(projectId);
  const journeys = personas.map((p) => getJourney(projectId, p.id));
  updateProgress(projectId, "journey", calcJourneyProgress(journeys));
}

function calcJourneyProgress(journeys: CustomerJourneyData[]): number {
  if (journeys.length === 0) return 0;
  const total = journeys.reduce((acc, j) => {
    const stages = Object.values(j.stages);
    const filled = stages.filter((s) => s.scene || s.actions).length;
    return acc + filled / stages.length;
  }, 0);
  return Math.min(100, Math.round((total / journeys.length) * 100));
}

// ─── Materials ──────────────────────────────────────────────

export function getMaterials(projectId: string): Material[] {
  return load<Material[]>(`materials-${projectId}`, []);
}

export function addMaterial(
  projectId: string,
  name: string,
  fileType: string,
  fileUrl: string
): Material {
  const materials = getMaterials(projectId);
  const material: Material = {
    id: uid(),
    projectId,
    name,
    fileType,
    fileUrl,
    createdAt: now(),
  };
  save(`materials-${projectId}`, [material, ...materials]);
  return material;
}

export function deleteMaterial(projectId: string, materialId: string): void {
  save(
    `materials-${projectId}`,
    getMaterials(projectId).filter((m) => m.id !== materialId)
  );
}

// ─── Progress ───────────────────────────────────────────────

function updateProgress(
  projectId: string,
  phase: "leanCanvas" | "persona" | "journey",
  value: number
): void {
  const project = getProject(projectId);
  if (!project) return;
  updateProject(projectId, {
    progress: { ...project.progress, [phase]: value },
  });
}
