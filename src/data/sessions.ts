import { mobilityRoutines, sessionSpecificRoutines } from "./mobilityRoutines";
import type { MobilityRoutine } from "../types/mobility";

export interface SessionDefinition {
  id: string;
  name: string;
  description: string;
  routines: MobilityRoutine[];
}

const session1Routines = mobilityRoutines.map((routine) => {
  if (routine.id !== "hip") return routine;

  const firstExercise = routine.exercises.find(({ exerciseId }) => exerciseId === "mobility_supine_windshield_wipers");
  if (!firstExercise) throw new Error("Session 1 hip routine is missing supine windshield wipers");

  return {
    ...routine,
    exercises: [firstExercise, ...routine.exercises.filter((exercise) => exercise !== firstExercise)],
  };
});

const sharedRoutines = mobilityRoutines.filter(({ id }) => id === "activation" || id === "thoracic");

export const sessions: SessionDefinition[] = [
  { id: "session-1", name: "Sesión 1", description: "Una sesión completa de movilidad general.", routines: session1Routines },
  { id: "session-2", name: "Sesión 2", description: "Activación, movilidad torácica y fuerza y estabilidad de cadera.",
    routines: [...sharedRoutines, ...sessionSpecificRoutines.filter(({ id }) => id === "hip-strength")] },
  { id: "session-3", name: "Sesión 3", description: "Activación, movilidad torácica y movilidad de cadera en posiciones profundas.",
    routines: [...sharedRoutines, ...sessionSpecificRoutines.filter(({ id }) => id === "hip-depth")] },
  { id: "session-4", name: "Sesión 4", description: "Activación, movilidad torácica y fuerza y control de cadera con banda.",
    routines: [...sharedRoutines, ...sessionSpecificRoutines.filter(({ id }) => id === "hip-band-control")] },
];
