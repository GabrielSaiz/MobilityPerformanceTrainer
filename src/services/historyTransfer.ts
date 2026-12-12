import { isFinishedSession, type FinishedSession } from "./storage";

export function serializeHistory(history: FinishedSession[]): string {
  return JSON.stringify({
    format: "mobility-performance-trainer-history",
    version: 1,
    exportedAt: new Date().toISOString(),
    sessions: history,
  }, null, 2);
}

export function parseHistory(text: string): FinishedSession[] {
  const value: unknown = JSON.parse(text);
  if (typeof value !== "object" || value === null ||
      !("format" in value) || value.format !== "mobility-performance-trainer-history" ||
      !("version" in value) || value.version !== 1 ||
      !("exportedAt" in value) || typeof value.exportedAt !== "string" || !Number.isFinite(Date.parse(value.exportedAt)) ||
      !("sessions" in value) || !Array.isArray(value.sessions) || !value.sessions.every(isFinishedSession)) {
    throw new Error("El archivo contiene un historial incompatible o inválido.");
  }
  return value.sessions;
}

export function mergeHistory(local: FinishedSession[], incoming: FinishedSession[], activeId?: string) {
  const ids = new Set(local.map(({ id }) => id));
  if (activeId) ids.add(activeId);
  const added = incoming.filter(({ id }) => {
    if (ids.has(id)) return false;
    ids.add(id);
    return true;
  });
  return {
    history: [...local, ...added].sort((a, b) => b.startedAt - a.startedAt),
    imported: added.length,
    skipped: incoming.length - added.length,
  };
}
