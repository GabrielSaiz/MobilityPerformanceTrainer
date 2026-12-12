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

function isActiveSession(value: unknown): value is ActiveSession {
  if (!isRecord(value) || typeof value.id !== "string" ||
      value.id.trim().length === 0 ||
      typeof value.definitionId !== "string" || typeof value.startedAt !== "number" ||
      !Number.isFinite(value.startedAt) || !isRecord(value.progress)) return false;
  const { routineId, runs, completedSets } = value.progress;
  const definition = sessions.find((session) => session.id === value.definitionId);
  return definition !== undefined && typeof routineId === "string" &&
    definition.routines.some((routine) => routine.id === routineId) &&
    isRecord(runs) && isRecord(completedSets) &&
    Object.entries(runs).every(([id, run]) => definition.routines.some((routine) => routine.id === id) && isRecord(run) &&
      typeof run.startedAt === "number" && Number.isFinite(run.startedAt) &&
      (run.finishedAt === null || (typeof run.finishedAt === "number" && Number.isFinite(run.finishedAt) && run.finishedAt >= run.startedAt))) &&
    Object.entries(completedSets).every(([id, sets]) =>
      mobilityRoutines.some((routine) => routine.exercises.some((exercise) => exercise.exerciseId === id && Array.isArray(sets) && sets.length === exercise.sets)) &&
      Array.isArray(sets) && sets.every((set) => typeof set === "boolean"));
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
  return value;
}

export function saveState(state: AppState): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}
