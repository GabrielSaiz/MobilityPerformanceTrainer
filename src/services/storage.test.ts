import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { loadState, saveState, type AppState } from "./storage";

const savedItems = new Map<string, string>();

describe("session progress persistence", () => {
  beforeEach(() => {
    savedItems.clear();
    vi.stubGlobal("localStorage", {
      getItem: (key: string) => savedItems.get(key) ?? null,
      setItem: (key: string, value: string) => savedItems.set(key, value),
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it.each([
    ["session-2", "hip-strength", "side-lying-straight-leg-raise", [true, false]],
    ["session-3", "hip-depth", "deep-squat-weight-shift", [true, false]],
    ["session-4", "hip-band-control", "seated-hip-external-rotation-band", [true, false]],
  ] as const)("round-trips progress for %s routine %s", (definitionId, routineId, exerciseId, sets) => {
    const state: AppState = {
      version: 1,
      active: {
        id: "in-progress",
        definitionId,
        startedAt: 1000,
        progress: {
          routineId,
          runs: { [routineId]: { startedAt: 1100, finishedAt: null } },
          completedSets: { [exerciseId]: [...sets] },
        },
      },
      history: [],
    };

    saveState(state);

    expect(loadState()).toEqual(state);
  });

  it("preserves old session 3 history and moves an active retired routine to the current session", () => {
    const oldFinishedSession = {
      id: "finished-before-update",
      definitionId: "session-3",
      startedAt: 1000,
      finishedAt: 2000,
      progress: {
        routineId: "hip" as const,
        runs: { hip: { startedAt: 1100, finishedAt: 1900 } },
        completedSets: { mobility_90_90_hip_switch: [true, false] },
      },
    };
    const state: AppState = {
      version: 1,
      active: {
        id: "active-before-update",
        definitionId: "session-3",
        startedAt: 3000,
        progress: {
          routineId: "hip",
          runs: { hip: { startedAt: 3100, finishedAt: null } },
          completedSets: { mobility_90_90_hip_switch: [true, false] },
        },
      },
      history: [oldFinishedSession],
    };

    saveState(state);

    const restored = loadState();
    expect(restored.history).toEqual([oldFinishedSession]);
    expect(restored.active?.progress.routineId).toBe("activation");
    expect(restored.active?.progress.runs.hip?.finishedAt).toBeGreaterThanOrEqual(3100);
    expect(restored.active?.progress.completedSets).toEqual(state.active?.progress.completedSets);
  });
});
