import type { MobilitySession } from "../types/mobility";
import { mobilityRoutines } from "../data/mobilityRoutines";
import { sessions } from "../data/sessions";

const STORAGE_KEY = "mobility-performance-trainer";

export interface ActiveSession {
  id: string;
  definitionId: string;
  startedAt: number;
  progress: MobilitySession;
}

export interface FinishedSession extends ActiveSession {
  finishedAt: number;
}

export interface AppState {
  version: 1;
  active: ActiveSession | null;
  history: FinishedSession[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function routinesForStoredSession(definitionId: string) {
  const definition = sessions.find((session) => session.id === definitionId);
  if (!definition) return [];
  if (definitionId !== "session-3") return definition.routines;
  const retiredRoutines = mobilityRoutines.filter(({ id }) => ["hip", "lumbar", "posterior"].includes(id));
  return [...definition.routines, ...retiredRoutines];
}

function isActiveSession(value: unknown): value is ActiveSession {
  if (!isRecord(value) || typeof value.id !== "string" ||
      value.id.trim().length === 0 ||
      typeof value.definitionId !== "string" || typeof value.startedAt !== "number" ||
      !Number.isFinite(value.startedAt) || !isRecord(value.progress)) return false;
  const { routineId, runs, completedSets } = value.progress;
  const definition = sessions.find((session) => session.id === value.definitionId);
  const allowedRoutines = routinesForStoredSession(value.definitionId);
  const expectedSetCounts = new Map(allowedRoutines.flatMap(({ exercises }) =>
    exercises.map(({ exerciseId, sets }) => [exerciseId, sets] as const)));
  return definition !== undefined && typeof routineId === "string" &&
    allowedRoutines.some((routine) => routine.id === routineId) &&
    isRecord(runs) && isRecord(completedSets) &&
    Object.entries(runs).every(([id, run]) => allowedRoutines.some((routine) => routine.id === id) && isRecord(run) &&
      typeof run.startedAt === "number" && Number.isFinite(run.startedAt) &&
      (run.finishedAt === null || (typeof run.finishedAt === "number" && Number.isFinite(run.finishedAt) && run.finishedAt >= run.startedAt))) &&
    Object.entries(completedSets).every(([id, sets]) => {
      const expectedSetCount = expectedSetCounts.get(id);
      return expectedSetCount !== undefined && Array.isArray(sets) && sets.length === expectedSetCount &&
        sets.every((set) => typeof set === "boolean");
    });
}

export function isFinishedSession(value: unknown): value is FinishedSession {
  return isActiveSession(value) && "finishedAt" in value &&
    typeof value.finishedAt === "number" && Number.isFinite(value.finishedAt) &&
    value.finishedAt >= value.startedAt &&
    Object.values(value.progress.runs).every((run) => run?.finishedAt != null);
}

function isAppState(value: unknown): value is AppState {
  return isRecord(value) && value.version === 1 &&
    (value.active === null || isActiveSession(value.active)) &&
    Array.isArray(value.history) && value.history.every(isFinishedSession);
}

export function loadState(): AppState {
  const text = localStorage.getItem(STORAGE_KEY);
  if (text === null) return { version: 1, active: null, history: [] };
  const value: unknown = JSON.parse(text);
  if (!isAppState(value)) {
    throw new Error("Los datos guardados tienen un formato o versión no compatible.");
  }
  if (!value.active) return value;
  const currentRoutines = sessions.find((session) => session.id === value.active!.definitionId)?.routines ?? [];
  if (currentRoutines.some(({ id }) => id === value.active!.progress.routineId)) return value;

  const { routineId, runs } = value.active.progress;
  const activeRun = runs[routineId];
  const migratedRuns = activeRun?.finishedAt === null
    ? { ...runs, [routineId]: { ...activeRun, finishedAt: Math.max(Date.now(), activeRun.startedAt) } }
    : runs;
  return {
    ...value,
    active: {
      ...value.active,
      progress: { ...value.active.progress, routineId: currentRoutines[0].id, runs: migratedRuns },
    },
  };
}

export function saveState(state: AppState): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}
