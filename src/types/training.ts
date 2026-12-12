export interface Exercise {
  id: string;
  name: string;
  description: string;
  instructions: string[];
  equipment: string[];
  capacity: string;
  safetyTips: string[];
  imageFileName?: string;
}

export interface WorkoutExercise {
  exerciseId: string;
  block: string;
  sets: number;
  target: {
    kind: "repetitions" | "duration" | "instruction";
    repetitions?: number;
    minimumRepetitions?: number;
    maximumRepetitions?: number;
    durationSeconds?: number;
    perSide?: boolean;
    note?: string;
  };
  restSeconds: {
    minimum: number;
    maximum: number;
  };
}

export interface WorkoutBlock {
  id: string;
  title: string;
  note: string;
}
