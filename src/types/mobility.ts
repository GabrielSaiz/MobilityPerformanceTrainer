import type { Exercise, WorkoutBlock, WorkoutExercise } from "./training";

export type MobilityRoutineId = "activation" | "thoracic" | "hip" | "posterior" | "lumbar" | "hip-strength" | "hip-depth" | "hip-band-control";
export type MobilityKind = "Movilidad dinámica" | "Estiramiento estático" | "Activación muscular" | "Control y estabilización";

export interface MobilityExercise extends Exercise {
  mobility: {
    kind: MobilityKind;
    bodyArea: string;
    objective: string;
    initialPosition: string;
    breathing: string;
    commonMistakes: string[];
    techniqueTips: string[];
    tags: string[];
    schematic: [string, string, string];
    catalogDetails?: {
      englishName: string;
      muscles: string;
      secondaryMuscles?: string;
      sets: string;
      target: string;
      rest: string;
      visualSequence: string;
      note?: string;
    };
  };
}

export interface MobilityRoutineExercise extends WorkoutExercise {
  estimatedSeconds: number;
  holdSeconds?: number;
}

export interface MobilityRoutine {
  id: MobilityRoutineId;
  name: string;
  description: string;
  blocks: WorkoutBlock[];
  exercises: MobilityRoutineExercise[];
}

export interface MobilitySession {
  routineId: MobilityRoutineId;
  runs: Partial<Record<MobilityRoutineId, {
    startedAt: number;
    finishedAt: number | null;
  }>>;
  completedSets: Partial<Record<string, boolean[]>>;
}

export function createMobilitySession(): MobilitySession {
  return { routineId: "activation", runs: {}, completedSets: {} };
}
