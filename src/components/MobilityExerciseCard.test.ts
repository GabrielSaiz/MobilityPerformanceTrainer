import { describe, expect, it } from "vitest";
import { formatMobilityDose } from "./MobilityExerciseCard";
import type { MobilityRoutineExercise } from "../types/mobility";

const exercise: MobilityRoutineExercise = {
  exerciseId: "glute-bridge",
  block: "hip-strength",
  sets: 2,
  target: { kind: "repetitions", minimumRepetitions: 12, maximumRepetitions: 15 },
  restSeconds: { minimum: 0, maximum: 0 },
  estimatedSeconds: 150,
};

describe("formatMobilityDose", () => {
  it("shows a repetition range and laterality", () => {
    expect(formatMobilityDose({ ...exercise, target: { ...exercise.target, perSide: true } }))
      .toBe("12-15 repeticiones por lado");
  });

  it("preserves exact repetition counts and custom notes", () => {
    expect(formatMobilityDose({ ...exercise, target: { kind: "repetitions", repetitions: 8 } }))
      .toBe("8 repeticiones");
    expect(formatMobilityDose({ ...exercise, target: { kind: "repetitions", repetitions: 8, note: "8 por lado y sentido" } }))
      .toBe("8 por lado y sentido");
  });
});
